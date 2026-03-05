

import axios from "axios"
import { v4 as uuidv4 } from "uuid";
import Bkash from "@/lib/bkashToken";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb-client";

const plans = {
  premium: {
    title: "Premium Access",
    price: 200, // BDT
    credits: 50,
  },
  institute: {
    title: "Institute Plan",
    price: 500, // BDT
    credits: 999999,
  },
};

interface BkashConfig {
    base_url: string | undefined,
    username: string | undefined,
    password: string | undefined,
    app_key: string | undefined,
    app_secret: string | undefined
}

interface PaymentDetails {
    amount: number,       // your product price
    callbackURL: string,  // your callback route
    orderID: string,      // your orderID
    reference: string,
    name: string,
    email: string,
    phone: string,
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user || !session.user.email) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { planId } = await req.json();
        const plan = plans[planId as keyof typeof plans];
        if (!plan) {
            return NextResponse.json(
                { message: "Invalid plan" },
                { status: 400 }
            );
        }

        const tran_id = `BKASH_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

        const client = await clientPromise;
        const db = client.db();
        await db.collection("orders").insertOne({
            tran_id,
            email: session.user.email,
            planId,
            amount: plan.price,
            status: "PENDING",
            paymentGateway: "bkash",
            createdAt: new Date(),
        });

        const bkashConfig: BkashConfig = {
            base_url: process.env.BKASH_BASE_URL,
            username: process.env.BKASH_USERNAME,
            password: process.env.BKASH_PASSWORD,
            app_key: process.env.BKASH_APP_KEY,
            app_secret: process.env.BKASH_APP_SECRET,
        };

        const paymentDetails: PaymentDetails = {
            amount: plan.price,
            callbackURL: process.env.BKASH_CALLBACK_URL || "http://localhost:3000/api/payment/bkash/callback",
            orderID: tran_id,
            reference: "1",
            name: session.user.name || "User",
            email: session.user.email,
            phone: "01XXXXXXXXX",
        };

        const result = await createPayment(bkashConfig, paymentDetails);

        if (result?.bkashURL) {
            return NextResponse.json({
                paymentUrl: result.bkashURL,
                tranId: tran_id,
            });
        }

        return NextResponse.json(
            { message: result?.statusMessage || "bKash initialization failed" },
            { status: 500 }
        );
    } catch (e: unknown) {
        console.error("bKash POST internal error:", e);
        const message = e instanceof Error ? e.message : "Internal Error";
        return NextResponse.json({ message }, { status: 500 });
    }
}

async function createPayment(bkashConfig: BkashConfig, paymentDetails: PaymentDetails) {
    try {
        const { amount, callbackURL, orderID, reference } = paymentDetails
        if (!amount) {
            return {
                statusCode: 2065,
                statusMessage: 'amount required'
            }
        } else {
            if (amount < 1) {
                return {
                    statusCode: 2065,
                    statusMessage: 'minimum amount 1'
                }
            }
        }

        if (!callbackURL) {
            return {
                statusCode: 2065,
                statusMessage: 'callbackURL required'
            }
        }

        const response = await axios.post(
            `${bkashConfig?.base_url}/tokenized/checkout/create`,
            {
                mode: "0011",
                currency: "BDT",
                intent: "sale",
                amount,
                callbackURL,
                payerReference: reference || "1",
                merchantInvoiceNumber: orderID || "Inv_" + uuidv4().substring(0, 6)
            },
            {
                headers: await authHeaders(bkashConfig),
            }
        )

        return response?.data
    } catch (e) {
        console.error("Create Bkash Payment Error:", e);
        return e
    }
}

export async function executePayment(bkashConfig: BkashConfig, paymentID: string) {
    try {
        const response = await axios.post(`${bkashConfig?.base_url}/tokenized/checkout/execute`,
            {
                paymentID,
            },
            {
                headers: await authHeaders(bkashConfig),
            }
        )

        return response?.data
    } catch (error) {
        console.log("Error from bkash exectePayment: ", error)
        return null
    }
}

const authHeaders = async (bkashConfig: BkashConfig) => {
    return {
        "Content-Type": "application/json",
        Accept: "application/json",
        authorization: await grantToken(bkashConfig),
        "x-app-key": bkashConfig?.app_key,
    }
}

const grantToken = async (bkashConfig: BkashConfig) => {
    try {
        const findToken = await Bkash.findOne({})

        if (!findToken || findToken.updatedAt < new Date(Date.now() - 3600000)) { // 1 hour
            return await setToken(bkashConfig)
        }

        return findToken.auth_token
    } catch (e) {
        console.log(e)
        return null
    }
}

const setToken = async (bkashConfig: BkashConfig) => {
    const response = await axios.post(
        `${bkashConfig?.base_url}/tokenized/checkout/token/grant`,
        tokenParameters(bkashConfig),
        {
            headers: tokenHeaders(bkashConfig),
        }
    )
    if (response?.data?.id_token) {
        const findToken = await Bkash.findOne({})
        if (findToken) {
            findToken.auth_token = response?.data?.id_token
            await findToken.save()
        } else {
            await Bkash.create(
                {
                    auth_token: response?.data?.id_token
                }
            )
        }
    }
    return response?.data?.id_token
}

const tokenParameters = (bkashConfig: BkashConfig) => {
    return {
        app_key: bkashConfig?.app_key,
        app_secret: bkashConfig?.app_secret,
    }
}

const tokenHeaders = (bkashConfig: BkashConfig) => {
    return {
        "Content-Type": "application/json",
        Accept: "application/json",
        username: bkashConfig?.username,
        password: bkashConfig?.password,
    }
}