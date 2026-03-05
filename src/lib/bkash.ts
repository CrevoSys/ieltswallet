import axios from "axios";
import clientPromise from "./mongodb-client";

const BKASH_CONFIG = {
    username: process.env.BKASH_USERNAME,
    password: process.env.BKASH_PASSWORD,
    app_key: process.env.BKASH_APP_KEY,
    app_secret: process.env.BKASH_APP_SECRET,
    base_url: process.env.BKASH_BASE_URL,
};

interface PaymentDetails {
    amount: string;
    callbackURL: string;
    orderID: string;
    reference?: string;
}

const getAuthHeaders = async () => {
    const token = await grantToken();
    return {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: token,
        "x-app-key": BKASH_CONFIG.app_key,
    };
};

const grantToken = async () => {
    try {
        const client = await clientPromise;
        const db = client.db();
        const collection = db.collection("bkash_tokens");

        const findToken = await collection.findOne({});

        // Check if token exists and is less than 50 minutes old (bkash tokens expire in 1 hour)
        if (findToken && findToken.updatedAt > new Date(Date.now() - 50 * 60 * 1000)) {
            return findToken.token;
        }

        const response = await axios.post(
            `${BKASH_CONFIG.base_url}/tokenized/checkout/token/grant`,
            {
                app_key: BKASH_CONFIG.app_key,
                app_secret: BKASH_CONFIG.app_secret,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    username: BKASH_CONFIG.username,
                    password: BKASH_CONFIG.password,
                },
            }
        );

        const newToken = response.data.id_token;

        if (findToken) {
            await collection.updateOne(
                { _id: findToken._id },
                { $set: { token: newToken, updatedAt: new Date() } }
            );
        } else {
            await collection.insertOne({
                token: newToken,
                updatedAt: new Date(),
                createdAt: new Date(),
            });
        }

        return newToken;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Bkash Grant Token Error:", error.response?.data || error.message);
        } else {
            console.error("Bkash Grant Token Error:", error);
        }
        throw new Error("Failed to grant bKash token");
    }
};

export const createBkashPayment = async (paymentDetails: PaymentDetails) => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.post(
            `${BKASH_CONFIG.base_url}/tokenized/checkout/create`,
            {
                mode: "0011",
                currency: "BDT",
                intent: "sale",
                amount: paymentDetails.amount,
                callbackURL: paymentDetails.callbackURL,
                payerReference: paymentDetails.reference || "1",
                merchantInvoiceNumber: paymentDetails.orderID,
            },
            { headers }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Bkash Create Payment Error:", error.response?.data || error.message);
            return error.response?.data || { statusMessage: error.message };
        }
        console.error("Bkash Create Payment Error:", error);
        return { statusMessage: "An unexpected error occurred" };
    }
};

export const executeBkashPayment = async (paymentID: string) => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.post(
            `${BKASH_CONFIG.base_url}/tokenized/checkout/execute`,
            { paymentID },
            { headers }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Bkash Execute Payment Error:", error.response?.data || error.message);
            return error.response?.data || { statusMessage: error.message };
        }
        console.error("Bkash Execute Payment Error:", error);
        return { statusMessage: "An unexpected error occurred" };
    }
};

export const queryBkashPayment = async (paymentID: string) => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.post(
            `${BKASH_CONFIG.base_url}/tokenized/checkout/payment/status`,
            { paymentID },
            { headers }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Bkash Query Payment Error:", error.response?.data || error.message);
            return error.response?.data || { statusMessage: error.message };
        }
        console.error("Bkash Query Payment Error:", error);
        return { statusMessage: "An unexpected error occurred" };
    }
};
