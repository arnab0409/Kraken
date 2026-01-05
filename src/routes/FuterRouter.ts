import { Hono } from "hono";
import trade from "../utility/KrakenConfig";
import { PRIVATE_KEY, PUBLIC_KEY } from "../utility/keys";
import { handleKrakenAPISync } from "../utility/test";

const futureRouter = new Hono(); 


futureRouter.post('/kraken/trade',async (c)=>{
    try {
        const reqBody = await c.req.json();

        const {symbol,orderType,action,size} = reqBody;

        const orderPayload =  {
            orderType: orderType,
            symbol: symbol,
            side: action,
            size: size,
            cliOrdId: "test",
        }

        const response = await trade({
            method: "POST",
            path: "/derivatives/api/v3/sendorder",
            body: orderPayload,
            publicKey: PUBLIC_KEY,
            privateKey: PRIVATE_KEY,
            environment: "https://demo-futures.kraken.com"
        });

        const data = await response.json();
        
        return c.json({
            response:data
        });

    } catch (error) {
        console.log(error);
        return c.json({
            error:"Internal Server Error"
        });
    }  
})


futureRouter.get('/kraken/balance',async (c) => {

    console.log(PUBLIC_KEY);
    console.log(PRIVATE_KEY);

    const response = await trade({ 
        method: "GET",
        path: "/derivatives/api/v3/fills",
        publicKey: PUBLIC_KEY,
        privateKey: PRIVATE_KEY,
        environment: "https://demo-futures.kraken.com"
    });

    const data = await response.json();

    return c.json({
        message:"Positions",
        data:data
    });
});

futureRouter.get('/kraken/test',async (c) => {

    console.log(PUBLIC_KEY);
    console.log(PRIVATE_KEY);

    const response = await trade({ 
        method: "GET",
        path: "/derivatives/api/v3/fills",
        publicKey: PUBLIC_KEY,
        privateKey: PRIVATE_KEY,
        environment: "https://demo-futures.kraken.com"
    });
    const error = await response.json();

    console.log(error);


    return c.json({
        message:"Positions",
        data:error
    });
});

futureRouter.get('/kraken/migartion-test',async (c) => {

    console.log(PUBLIC_KEY);
    console.log(PRIVATE_KEY);

    const data = await handleKrakenAPISync({apiPublicKey:"Mw910lLjaWDNLQlc8/0psb3ew/nf7C7Dv8d+DVMfPiKgLrNAa95vU4Bi",apiPrivateKey:"KIxoAqjm8+BbG2AZadvw9PWvuaS/VWneP/q0GP4wZTzIGrNpVCZgLEg0T/6J2pkQNqz72Ot2CsthtPuAm4gE0Pnr"});
    
    return c.json({
        message:"Positions",
        data:data
    });
});


export default futureRouter;