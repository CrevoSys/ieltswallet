import axios from "axios";
import BkashToken from "@/lib/bkashToken";

export interface BkashConfig {
    base_url: string;
    username: string;
    password: string;
    app_key: string;
    app_secret: string;
}

export interface PaymentDetails {
    amount: number;
    callbackURL: string;
    orderID: string;
    reference: string;
}

const getBkashConfig = (): BkashConfig => {
    const isSandbox = process.env.BKASH_IS_SANDBOX === 'true';
    return {
        base_url: isSandbox 
            ? "https://tokenized.sandbox.bka.sh/v1.2.0-beta" 
            : "https://tokenized.pay.bka.sh/v1.2.0-beta",
        username: process.env.BKASH_USERNAME || "",
        password: process.env.BKASH_PASSWORD || "",
        app_key: process.env.BKASH_APP_KEY || "",
        app_secret: process.env.BKASH_APP_SECRET || "",
    };
};

export const grantToken = async () => {
    const config = getBkashConfig();
    try {
        const tokenDoc = await BkashToken.findOne({});

        // Token is valid for 1 hour, check if it exists and is less than 50 mins old
        if (tokenDoc && tokenDoc.updatedAt > new Date(Date.now() - 50 * 60 * 1000)) {
            return tokenDoc.idToken;
        }

        const response = await axios.post(
            `${config.base_url}/tokenized/checkout/token/grant`,
            {
                app_key: config.app_key,
                app_secret: config.app_secret,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    username: config.username,
                    password: config.password,
                },
            }
        );

        if (response.data?.id_token) {
            if (tokenDoc) {
                tokenDoc.idToken = response.data.id_token;
                tokenDoc.refreshToken = response.data.refresh_token;
                await tokenDoc.save();
            } else {
                await BkashToken.create({
                    idToken: response.data.id_token,
                    refreshToken: response.data.refresh_token,
                });
            }
            return response.data.id_token;
        }
        throw new Error("Failed to grant bKash token");
    } catch (e: unknown) {
        if (axios.isAxiosError(e)) {
            console.error("bKash Grant Token Error:", e.response?.data || e.message);
        } else {
            console.error("bKash Grant Token Error:", e);
        }
        throw e;
    }
};

const authHeaders = async () => {
    const config = getBkashConfig();
    const token = await grantToken();
    return {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: token,
        "X-App-Key": config.app_key,
    };
};

export async function createBkashPayment(paymentDetails: PaymentDetails) {
    const config = getBkashConfig();
    try {
        const { amount, callbackURL, orderID, reference } = paymentDetails;
        
        const response = await axios.post(
            `${config.base_url}/tokenized/checkout/create`,
            {
                mode: "0011",
                currency: "BDT",
                intent: "sale",
                amount: amount.toString(),
                callbackURL,
                payerReference: reference || "1",
                merchantInvoiceNumber: orderID,
            },
            {
                headers: await authHeaders(),
            }
        );

        return response.data;
    } catch (e: unknown) {
        if (axios.isAxiosError(e)) {
            console.error("Create bKash Payment Error:", e.response?.data || e.message);
        } else {
            console.error("Create bKash Payment Error:", e);
        }
        throw e;
    }
}

export async function executeBkashPayment(paymentID: string) {
    const config = getBkashConfig();
    try {
        const response = await axios.post(
            `${config.base_url}/tokenized/checkout/execute`,
            { paymentID },
            {
                headers: await authHeaders(),
            }
        );

        return response.data;
    } catch (e: unknown) {
        if (axios.isAxiosError(e)) {
            console.error("Execute bKash Payment Error:", e.response?.data || e.message);
        } else {
            console.error("Execute bKash Payment Error:", e);
        }
        throw e;
    }
}

export async function queryBkashPayment(paymentID: string) {
    const config = getBkashConfig();
    try {
        const response = await axios.post(
            `${config.base_url}/tokenized/checkout/payment/status`,
            { paymentID },
            {
                headers: await authHeaders(),
            }
        );

        return response.data;
    } catch (e: unknown) {
        if (axios.isAxiosError(e)) {
            console.error("Query bKash Payment Error:", e.response?.data || e.message);
        } else {
            console.error("Query bKash Payment Error:", e);
        }
        throw e;
    }
}
