import crypto from 'node:crypto';
import { GiveawayEntryTransaction, User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES, getInsufficientBalanceCode } from '../utils/errorCodes.js';

const CURRENCY_FIELD_MAP = Object.freeze({
  VEs: 'balances.VEs',
  SVEs: 'balances.SVEs',
  Tokens: 'balances.Tokens',
});

export function getCurrencyField(currency) {
  const field = CURRENCY_FIELD_MAP[currency];
  if (!field) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Unsupported reward currency configured.');
  }
  return field;
}

/**
 * Atomically verifies and deducts the exact server-determined currency balance
 * inside an active MongoDB session transaction.
 */
export async function debitUserBalanceAtomic({ userId, currency, amount, session }) {
  const balanceField = getCurrencyField(currency);

  const existingUser = await User.findOne({ userId }).session(session).lean();
  if (!existingUser) {
    throw new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Authenticated user account not found.');
  }

  const balanceBefore = Number(existingUser.balances?.[currency] || 0);
  if (balanceBefore < amount) {
    const deficit = amount - balanceBefore;
    throw new AppError(
      400,
      getInsufficientBalanceCode(currency),
      `Not enough ${currency}. You need ${deficit} more ${currency} to join this giveaway.`
    );
  }

  const updatedUser = await User.findOneAndUpdate(
    {
      userId,
      isSuspended: false,
      [balanceField]: { $gte: amount },
    },
    {
      $inc: { [balanceField]: -amount },
    },
    {
      new: true,
      session,
    }
  );

  if (!updatedUser) {
    throw new AppError(
      400,
      getInsufficientBalanceCode(currency),
      `Insufficient ${currency} balance to complete participation.`
    );
  }

  const balanceAfter = Number(updatedUser.balances?.[currency] || 0);
  return {
    balanceBefore,
    balanceAfter,
    updatedBalances: updatedUser.balances,
  };
}

/**
 * Compensating reversal support (Section 68): never deletes original ledger records;
 * appends a REVERSAL transaction and credits the wallet atomically.
 */
export async function createReversalTransaction({ originalTransactionId, session }) {
  const original = await GiveawayEntryTransaction.findOne({
    transactionId: originalTransactionId,
    type: 'ENTRY',
    status: 'SUCCESS',
  }).session(session);

  if (!original) {
    throw new AppError(404, ERROR_CODES.VALIDATION_ERROR, 'Original transaction not found for reversal.');
  }

  const balanceField = getCurrencyField(original.currency);
  const updatedUser = await User.findOneAndUpdate(
    { userId: original.userId },
    { $inc: { [balanceField]: original.amount } },
    { new: true, session }
  );

  const balanceAfter = Number(updatedUser.balances?.[original.currency] || 0);
  const balanceBefore = Math.max(0, balanceAfter - original.amount);

  original.status = 'REVERSED';
  await original.save({ session });

  const reversalId = `REV-${crypto.randomUUID()}`;
  const [reversalDoc] = await GiveawayEntryTransaction.create(
    [
      {
        transactionId: reversalId,
        userId: original.userId,
        giveawayId: original.giveawayId,
        prizeId: original.prizeId,
        currency: original.currency,
        amount: original.amount,
        type: 'REVERSAL',
        status: 'REVERSED',
        balanceBefore,
        balanceAfter,
        reversedTransactionId: original.transactionId,
      },
    ],
    { session }
  );

  return reversalDoc;
}
