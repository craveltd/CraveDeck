export type PayoutBank = {
  code: string;
  name: string;
};

export type ResolvedPayoutAccount = {
  accountName: string;
};

export type ResolvePayoutAccountInput = {
  bankCode: string;
  accountNumber: string;
};

/**
 * The backend owns the list of supported banks and the
 * account-name lookup. Deck only presents and captures.
 */
export interface PayoutAccountGateway {
  listBanks(): Promise<PayoutBank[]>;

  /**
   * Resolves the registered account name for a bank
   * account. Rejects with an Error whose message is safe
   * to show the vendor when the account cannot be found.
   */
  resolveAccount(
    input: ResolvePayoutAccountInput
  ): Promise<ResolvedPayoutAccount>;
}
