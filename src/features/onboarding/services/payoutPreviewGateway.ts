import type {
  PayoutAccountGateway,
  PayoutBank,
} from "./payoutGateway";

const PREVIEW_BANKS: PayoutBank[] = [
  { code: "044", name: "Access Bank" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "058", name: "Guaranty Trust Bank" },
  { code: "50211", name: "Kuda Microfinance Bank" },
  { code: "50515", name: "Moniepoint MFB" },
  { code: "999992", name: "OPay" },
  { code: "999991", name: "PalmPay" },
  { code: "033", name: "United Bank for Africa" },
  { code: "035", name: "Wema Bank" },
  { code: "057", name: "Zenith Bank" },
];

function wait(milliseconds: number) {
  return new Promise<void>((resolve) =>
    window.setTimeout(resolve, milliseconds)
  );
}

/**
 * Preview data only. An account number ending in 0000
 * simulates "account not found".
 */
export const payoutPreviewGateway: PayoutAccountGateway =
  {
    async listBanks() {
      await wait(250);
      return PREVIEW_BANKS;
    },

    async resolveAccount({ accountNumber }) {
      await wait(900);

      if (accountNumber.endsWith("0000")) {
        throw new Error(
          "We couldn't find that account. Check the bank and number."
        );
      }

      return { accountName: "PREVIEW ACCOUNT HOLDER" };
    },
  };
