import crypto from "crypto";
import { fetchJson, errorDetail } from "@/lib/http";

const NAGAD_HEADERS = {
  "X-KM-Api-Version": "v2.0",
  "X-KM-IP-V4": "127.0.0.1",
  "X-KM-Client-Type": "PC_WEB",
};

export interface NagadOrderData {
  orderId: string;
  amount: string;
  callbackUrl: string;
}

export class NagadPayment {
  private merchantId: string;
  private merchantPrivateKey: string;
  private nagadPublicKey: string;
  private baseUrl: string;
  private merchantPhone: string;

  constructor() {
    this.merchantId = process.env.NAGAD_MERCHANT_ID || "";
    this.merchantPrivateKey = process.env.NAGAD_MERCHANT_PRIVATE_KEY || "";
    this.nagadPublicKey = process.env.NAGAD_PUBLIC_KEY || "";
    this.baseUrl = process.env.NAGAD_BASE_URL || "https://test.sandbox.mynagad.com:30000/api/dfs/check-out/v2";
    this.merchantPhone = process.env.NAGAD_MERCHANT_PHONE || "";
  }

  private encrypt(data: string): string {
    const buffer = Buffer.from(data);
    const encrypted = crypto.publicEncrypt(
      {
        key: `-----BEGIN PUBLIC KEY-----\n${this.nagadPublicKey}\n-----END PUBLIC KEY-----`,
        padding: crypto.constants.RSA_PKCS1_PADDING,
      },
      buffer
    );
    return encrypted.toString("base64");
  }

  private decrypt(data: string): string {
    const buffer = Buffer.from(data, "base64");
    const decrypted = crypto.privateDecrypt(
      {
        key: `-----BEGIN PRIVATE KEY-----\n${this.merchantPrivateKey}\n-----END PRIVATE KEY-----`,
        padding: crypto.constants.RSA_PKCS1_PADDING,
      },
      buffer
    );
    return decrypted.toString();
  }

  private sign(data: string): string {
    const signer = crypto.createSign("SHA256");
    signer.update(data);
    signer.end();
    return signer.sign(
      `-----BEGIN PRIVATE KEY-----\n${this.merchantPrivateKey}\n-----END PRIVATE KEY-----`,
      "base64"
    );
  }

  private generateRandomString(length: number): string {
    return crypto.randomBytes(length).toString("hex").substring(0, length);
  }

  public async createPayment(order: NagadOrderData) {
    try {
      const sensitiveData = {
        merchantId: this.merchantId,
        datetime: new Date().toISOString().replace(/T/, " ").replace(/\..+/, ""),
        orderId: order.orderId,
        amount: order.amount,
        challenge: this.generateRandomString(20),
      };

      // Step 1: Initialize
      const initializeResponse = await fetchJson(`${this.baseUrl}/check-out/initialize/${this.merchantId}/${order.orderId}`, {
        method: "POST",
        json: {
          accountNumber: this.merchantPhone,
          dateTime: sensitiveData.datetime,
          sensitiveData: this.encrypt(JSON.stringify(sensitiveData)),
          signature: this.sign(JSON.stringify(sensitiveData)),
        },
        headers: NAGAD_HEADERS,
      });

      if (initializeResponse.reason) {
        throw new Error(initializeResponse.message || "Nagad initialization failed");
      }

      const decryptedResponse = JSON.parse(this.decrypt(initializeResponse.sensitiveData));
      const paymentReference = initializeResponse.paymentReferenceId;

      // Step 2: Complete Initiation
      const sensitiveDataComplete = {
        merchantId: this.merchantId,
        orderId: order.orderId,
        currencyCode: "050",
        amount: order.amount,
        challenge: decryptedResponse.challenge,
      };

      const completeResponse = await fetchJson(`${this.baseUrl}/check-out/complete/${paymentReference}`, {
        method: "POST",
        json: {
          sensitiveData: this.encrypt(JSON.stringify(sensitiveDataComplete)),
          signature: this.sign(JSON.stringify(sensitiveDataComplete)),
          merchantCallbackURL: order.callbackUrl,
        },
        headers: NAGAD_HEADERS,
      });

      return completeResponse;
    } catch (error: unknown) {
      console.error("Nagad createPayment error:", errorDetail(error));
      throw error;
    }
  }

  public async verifyPayment(paymentReferenceId: string) {
    try {
      return await fetchJson(`${this.baseUrl}/check-out/verify/${paymentReferenceId}`, { headers: NAGAD_HEADERS });
    } catch (error: unknown) {
      console.error("Nagad verifyPayment error:", errorDetail(error));
      throw error;
    }
  }
}
