declare module "@paystack/inline-js" {
  interface PaystackTransactionOptions {
    key: string;
    email: string;
    amount: number;
    currency?: string;
    metadata?: Record<string, unknown>;
    onSuccess?: (transaction: { reference?: string }) => void | Promise<void>;
    onCancel?: () => void;
  }

  export default class PaystackPop {
    newTransaction(options: PaystackTransactionOptions): void;
  }
}
