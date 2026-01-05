import {createHash, createHmac } from "crypto";
import {URLSearchParams} from "url"

function trade({method = "GET", path = "", query = {}, body = {}, nonce = "", publicKey = "", privateKey = "", environment = ""}) {

   console.log(body);
   let url = environment + path
   let queryString = ""
   if (Object.keys(query).length > 0) {
      queryString = mapToURLValues(query).toString()
      url += "?" + queryString
   }
   let bodyString = null
   if (Object.keys(body).length > 0) {
      bodyString = mapToURLValues(body).toString()
   }
   const headers:any = {}
   if (publicKey.length > 0) {
      headers["APIKey"] = publicKey
      headers["Authent"] = getSignature(privateKey, queryString + (bodyString ?? ""), nonce, path)
      if (nonce.length > 0) {
         headers["Nonce"] = nonce
      }
   }

   return fetch(url, { method: method, headers: headers, body: bodyString })
}

function getSignature(privateKey = "", data = "", nonce = "", path = "") {
   console.log("demo");
   console.log(privateKey,data,nonce,path);
   return sign({
      privateKey: privateKey,
      message: createHash("sha256")
      .update(data + nonce + path.replace("/derivatives", ""))
      .digest("binary")
   });
}


function sign({privateKey = "", message = ""}) {
   return createHmac(
      "sha512",
      Buffer.from(privateKey, "base64")
   )
   .update(message, "binary")
   .digest("base64")
}

function mapToURLValues(object: Record<string, any>): URLSearchParams {
  const entries: [string, string][] = Object.entries(object).map(([k, v]) => {
    if (typeof v === "object") {
      v = JSON.stringify(v)
    }
    return [k, String(v)]
  })

  return new URLSearchParams(entries);
}



// function trade({method = "GET", path = "", nonce = "", publicKey = "", privateKey = "", environment = ""}) {

//    let url = environment + path
   
//    const headers:any = {}
//    if (publicKey.length > 0) {
//       headers["APIKey"] = publicKey
//       headers["Authent"] = getSignature(privateKey, "", nonce, path)
//       if (nonce.length > 0) {
//          headers["Nonce"] = nonce
//       }
//    }

//    return fetch(url, { method: method, headers: headers })
// }

// function getSignature(privateKey = "", data = "", nonce = "", path = "") {
//    return sign({
//       privateKey: privateKey,
//       message: createHash("sha256")
//       .update(data + nonce + path.replace("/derivatives", ""))
//       .digest("binary")
//    })
// }

// function sign({privateKey = "", message = ""}) {
//    return createHmac(
//       "sha512",
//       Buffer.from(privateKey, "base64")
//    )
//    .update(message, "binary")
//    .digest("base64")
// }

// function mapToURLValues(object: Record<string, any>): URLSearchParams {
//   const entries: [string, string][] = Object.entries(object).map(([k, v]) => {
//     if (typeof v === "object") {
//       v = JSON.stringify(v)
//     }
//     return [k, String(v)]
//   })

//   return new URLSearchParams(entries);
// }


export default trade;


