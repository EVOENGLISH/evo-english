/* ==========================================================================
   EVO ENGLISH — /api/checkout-premium (Vercel Serverless Function)
   El alumno toca "Comprar" en la tienda premium. Aquí:
     1) se comprueba su sesión y el objeto en la base (el PRECIO sale de la
        base de datos, nunca de lo que mande el celular),
     2) se crea una página de pago de Stripe (pago único, en pesos),
     3) se devuelve la dirección para abrirla.
   El objeto se activa solo cuando Stripe avisa a /api/stripe-webhook.
   Variables necesarias en Vercel: STRIPE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY
   ========================================================================== */
"use strict";

var SUPABASE_URL = "https://djldztsatvzgemashunk.supabase.co";

async function rpc(nombre, params) {
  var llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!llave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en Vercel.");
  var cab = { "apikey": llave, "Content-Type": "application/json" };
  if (llave.indexOf("eyJ") === 0) cab["Authorization"] = "Bearer " + llave;
  var r = await fetch(SUPABASE_URL + "/rest/v1/rpc/" + nombre, { method: "POST", headers: cab, body: JSON.stringify(params) });
  var t = await r.text();
  if (!r.ok) throw new Error("Supabase " + r.status + ": " + t);
  try { return JSON.parse(t); } catch (e) { return t; }
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "metodo" }); return; }
  var llave = process.env.STRIPE_SECRET_KEY;
  if (!llave) { res.status(500).json({ error: "sin_stripe" }); return; }

  var cuerpo = req.body;
  if (typeof cuerpo === "string") { try { cuerpo = JSON.parse(cuerpo); } catch (e) { cuerpo = null; } }
  var token = cuerpo && typeof cuerpo.token === "string" ? cuerpo.token : "";
  var item = cuerpo && typeof cuerpo.item === "string" ? cuerpo.item : "";
  if (token.length < 32 || !/^[a-z0-9_]{2,40}$/.test(item)) { res.status(400).json({ error: "datos" }); return; }

  try {
    var prep = await rpc("sistema_premium_preparar", { p_token: token, p_item: item });
    if (!prep || !prep.ok) { res.status(200).json({ ok: false, error: (prep && prep.error) || "no_se_pudo", tope: prep && prep.tope, gastado: prep && prep.gastado }); return; }

    var host = req.headers["x-forwarded-host"] || req.headers.host;
    var origen = "https://" + host;
    var d = new URLSearchParams();
    d.append("mode", "payment");
    d.append("locale", "es");
    d.append("client_reference_id", prep.usuario);
    d.append("line_items[0][quantity]", "1");
    d.append("line_items[0][price_data][currency]", "mxn");
    d.append("line_items[0][price_data][unit_amount]", String(prep.mxn * 100));
    d.append("line_items[0][price_data][product_data][name]", "EVO ENGLISH — " + prep.objeto);
    d.append("line_items[0][price_data][product_data][description]", "Objeto exclusivo para tu perfil. Solo cambia tu apariencia, no da ventaja en el juego.");
    d.append("metadata[tipo]", "premium");
    d.append("metadata[usuario]", prep.usuario);
    d.append("metadata[item]", item);
    d.append("payment_intent_data[metadata][tipo]", "premium");
    d.append("payment_intent_data[metadata][usuario]", prep.usuario);
    d.append("payment_intent_data[metadata][item]", item);
    d.append("success_url", origen + "/app?premium=ok&item=" + encodeURIComponent(item));
    d.append("cancel_url", origen + "/app?premium=cancelado");

    var r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + llave.trim(), "Content-Type": "application/x-www-form-urlencoded" },
      body: d.toString()
    });
    var j = await r.json();
    if (!r.ok || !j.url) {
      console.error("Stripe premium error:", JSON.stringify(j && j.error ? j.error : j));
      res.status(502).json({ error: "stripe" });
      return;
    }
    res.status(200).json({ ok: true, url: j.url });
  } catch (err) {
    console.error("checkout-premium:", err && err.message ? err.message : err);
    res.status(502).json({ error: "servidor" });
  }
};
