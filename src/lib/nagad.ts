import crypto from "crypto";
import axios from "axios";

export interface NagadOrderData {
  orderId: string;
  amount: string;
  phone: string;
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
      const initializeResponse = await axios.post(
        `${this.baseUrl}/check-out/initialize/${this.merchantId}/${order.orderId}`,
        {
          accountNumber: this.merchantPhone,
          dateTime: sensitiveData.datetime,
          sensitiveData: this.encrypt(JSON.stringify(sensitiveData)),
          signature: this.sign(JSON.stringify(sensitiveData)),
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-KM-Api-Version": "v2.0",
            "X-KM-IP-V4": "127.0.0.1",
            "X-KM-Client-Type": "PC_WEB",
          },
        }
      );

      if (initializeResponse.data.reason) {
        throw new Error(initializeResponse.data.message || "Nagad initialization failed");
      }

      const decryptedResponse = JSON.parse(this.decrypt(initializeResponse.data.sensitiveData));
      const paymentReference = initializeResponse.data.paymentReferenceId;

      // Step 2: Complete Initiation
      const sensitiveDataComplete = {
        merchantId: this.merchantId,
        orderId: order.orderId,
        currencyCode: "050",
        amount: order.amount,
        challenge: decryptedResponse.challenge,
      };

      const completeResponse = await axios.post(
        `${this.baseUrl}/check-out/complete/${paymentReference}`,
        {
          sensitiveData: this.encrypt(JSON.stringify(sensitiveDataComplete)),
          signature: this.sign(JSON.stringify(sensitiveDataComplete)),
          merchantCallbackURL: order.callbackUrl,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-KM-Api-Version": "v2.0",
            "X-KM-IP-V4": "127.0.0.1",
            "X-KM-Client-Type": "PC_WEB",
          },
        }
      );

      return completeResponse.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error("Nagad createPayment error:", error.response?.data || error.message);
      } else {
        console.error("Nagad createPayment error:", error);
      }
      throw error;
    }
  }

  public async verifyPayment(paymentReferenceId: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/check-out/verify/${paymentReferenceId}`, {
        headers: {
          "Content-Type": "application/json",
          "X-KM-Api-Version": "v2.0",
          "X-KM-IP-V4": "127.0.0.1",
          "X-KM-Client-Type": "PC_WEB",
        },
      });

      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error("Nagad verifyPayment error:", error.response?.data || error.message);
      } else {
        console.error("Nagad verifyPayment error:", error);
      }
      throw error;
    }
  }
}
