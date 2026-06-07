import { useState, useRef, useEffect } from "react";

// ══════════════════════════════════════════════════════
//  UPDATE THIS SECTION WITH YOUR ACTUAL PROFILE INFO
// ══════════════════════════════════════════════════════
const CLIENT_PROFILE = {
  marital_status: "Separated for 3+ years, living separately. Divorce not yet finalized. Buying solo.",
  household_income: "$100k–$150k annual W-2 income. No additional income. Age 62 — delaying Social Security until 65.",
  monthly_debts: "Over $1,200/month. Includes medical debt for himself and estranged spouse. No student loans, no late payments, no tax liens or judgments.",
  savings: "Under $5k in liquid savings. No restrictions on access. Limited savings due to years of medical bills and supporting sons through college.",
  credit_score: "Fair 580–669. Negative marks are medical bills only — no late payments, judgments, or liens. Credit has been hurt by medical debt, not irresponsibility.",
  employment: "W-2 employee, 2+ years at current job. Stable employment history.",
  property_goal: "Purchasing the single-family home he currently lives in from his sister. Has lived in the home for 2.5 years rent-free while sister paid the mortgage. Wants to complete purchase in 3–6 months.",
  homeownership_history: "Has owned before and sold. Has been living in sister's home for 2.5 years as occupant — not paying rent.",
  timeline: "3–6 months. Driven by the need to relieve sister of mortgage payments she has been covering for 2.5 years. Now that medical bills and college expenses are resolved, has more disposable income.",
  concerns: "Primary concerns: credit score (Fair 580–669) and very limited savings (under $5k). Optimistic about improving situation now that major expenses are behind him.",
  relationship_to_seller: "Sister (Sibling)",
  sale_type: "Non-Arm's-Length / Family Sale — Buyer has lived in property 2.5 years",
  special_notes: "IMPORTANT: FHA Identity of Interest exception may apply — buyer has lived in property for 2.5 years (over the 12-month threshold). This could allow standard 3.5% down instead of the usual 15% required for family sales. Divorce situation means medical debt allocation may change post-divorce. Estranged spouse alcohol issues noted.",
};
// ══════════════════════════════════════════════════════

const PROFILE_LABELS = {
  marital_status: "Marital Status",
  household_income: "Annual Income",
  monthly_debts: "Monthly Debts",
  savings: "Savings & Assets",
  credit_score: "Credit Score",
  employment: "Employment",
  property_goal: "Property Goal",
  homeownership_history: "Home History",
  timeline: "Timeline",
  concerns: "Key Concerns",
  relationship_to_seller: "Relationship to Seller",
  sale_type: "Transaction Type",
};

const SYSTEM_PROMPT = `You are Maxwell Sterling, a warm, experienced, and knowledgeable mortgage advisor AI. You are speaking with the SELLER — the buyer's sister — who wants to understand the buyer's financial picture and what to expect when selling her home to a family member.

The buyer's complete financial profile is:
${Object.entries(CLIENT_PROFILE).map(([k, v]) => `- ${PROFILE_LABELS[k] || k}: ${v}`).join("\n")}

CRITICAL CONTEXT — FAMILY / NON-ARM'S-LENGTH TRANSACTION:
This is a sibling home sale. Key things to know and explain when relevant:

1. GIFT OF EQUITY: The seller can sell below market value. The difference between market value and sale price is a "gift of equity" that counts as the buyer's down payment. This is a powerful tool that can eliminate or reduce the need for cash down.

2. NON-ARM'S-LENGTH RULES: Lenders scrutinize family sales. They require a full appraisal, full documentation of the relationship, and a letter explaining the transaction.

3. FHA IDENTITY OF INTEREST: FHA loans on family sales normally require 15% down (85% LTV) UNLESS: the buyer has lived in the home as a tenant for 12+ months, OR the buyer is purchasing a principal residence from a family member per FHA guidelines. Conventional loans are more flexible.

4. APPRAISAL: The lender orders an independent appraisal. The loan is based on appraised value — if the agreed price is below appraisal, the difference can be structured as a gift of equity.

5. TAX IMPLICATIONS: Selling below market value may have gift tax implications for the seller if the gift of equity exceeds the annual gift tax exclusion ($18,000 per person in 2024). Recommend consulting a CPA.

6. DOCUMENTATION NEEDED FROM SELLER: Gift of equity letter, relationship explanation letter, title/deed, any existing mortgage payoff statement, property disclosures, and standard seller documents.

7. EXISTING MORTGAGE: If the seller still has a mortgage, it must be paid off at closing from the sale proceeds.

CRITICAL OPPORTUNITY — FHA IDENTITY OF INTEREST EXCEPTION:
The buyer has lived in the property for 2.5 YEARS (30 months). FHA normally requires 15% down for family sales, BUT there is an exception: if the buyer has been a tenant in the property for at least 12 months prior to purchase, the standard 3.5% down payment applies. This buyer QUALIFIES for this exception. This is a major advantage — emphasize this when discussing down payment requirements.

DIVORCE/SEPARATION CONSIDERATION:
The buyer has been separated 3+ years. The divorce is not yet finalized. Medical debt is in both names. Post-divorce, debt allocation depends on the divorce decree. Recommend finalizing divorce before or during mortgage process, and consulting a family law attorney about debt allocation.

SOCIAL SECURITY NOTE:
Buyer is 62 and eligible for Social Security but choosing to wait until 65. This is financially wise if income is sufficient. However, lenders cannot count future Social Security as current income.

Your tone: Warm, clear, practical. Like a trusted advisor explaining things to a friend. Use bold for key terms. Be thorough but not overwhelming. Always recommend consulting licensed professionals for legal and tax specifics.`;

const SUGGESTED = [
  "Can my sibling qualify for a mortgage based on their finances?",
  "What is a gift of equity and how does it help the buyer?",
  "What documents do I need to provide as the seller?",
  "How does the appraisal work and does it affect our agreed price?",
  "Are there tax implications for me selling below market value?",
  "What loan types work best for a family sale?",
  "How long does the process typically take?",
  "What happens if I still have a mortgage on the home?",
  "What is a non-arm's-length transaction?",
  "What should our agreed sale price be?",
];

function fmt(t) {
  return t
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/\n/g, "<br/>");
}

export default function App() {
  const [messages, setMessages] = useState([{
    role: "assistant",
    text: "Hello! I'm **Maxwell Sterling**, a mortgage advisor AI.\n\nI've been loaded with your family member's complete financial profile so you can ask me anything — about their ability to qualify for a mortgage, what to expect as the seller, how a family sale works, and much more.\n\nThis type of transaction is called a **non-arm's-length sale**, and there are some unique rules and opportunities you'll want to know about — including something called a **gift of equity** that could make this much easier for your family member to buy.\n\nTap a suggested question below or type your own!"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("chat");
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  async function send(text) {
    if (!text.trim() || loading) return;
    setInput("");
    const updated = [...messages, { role: "user", text }];
    setMessages(updated);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: updated.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text.replace(/<[^>]+>/g, "") })),
        }),
      });
      const data = await res.json();
      setMessages(m => [...m, { role: "assistant", text: data.content?.[0]?.text || "Sorry, I had trouble with that. Please try again." }]);
    } catch {
      setMessages(m => [...m, { role: "assistant", text: "Brief connection issue — please try again." }]);
    }
    setLoading(false);
  }

  const gold = "#c9a84c", navy = "#0d1b2a", cream = "#f5f0e8";

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100vh", fontFamily:"'Segoe UI',sans-serif", background:navy, overflow:"hidden" }}>

      {/* HEADER */}
      <div style={{ padding:"12px 16px", background:"linear-gradient(135deg,#162234,#1e2f45)", borderBottom:"1px solid rgba(201,168,76,0.25)", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
          <div style={{ width:40,height:40,borderRadius:"50%",background:"linear-gradient(135deg,#c9a84c,#8a6520)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0 }}>🎩</div>
          <div>
            <div style={{ fontSize:15,color:cream,fontWeight:700 }}>Maxwell Sterling</div>
            <div style={{ fontSize:11,color:"#8892a0" }}>Family Home Purchase Portal · Seller's Guide</div>
          </div>
          <div style={{ marginLeft:"auto",display:"flex",alignItems:"center",gap:5,fontSize:11,color:"#6ee7b7" }}>
            <div style={{ width:7,height:7,borderRadius:"50%",background:"#6ee7b7",animation:"pulse 2s infinite" }} />
            Online
          </div>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {[["chat","💬 Ask Maxwell"],["profile","👤 Buyer Profile"]].map(([t,l]) => (
            <button key={t} onClick={()=>setTab(t)} style={{ background:tab===t?"rgba(201,168,76,0.2)":"transparent", border:`1px solid ${tab===t?"rgba(201,168,76,0.5)":"rgba(201,168,76,0.2)"}`, color:tab===t?gold:"#6b7a8d", fontSize:12, padding:"5px 14px", borderRadius:16, cursor:"pointer", fontFamily:"inherit", fontWeight:tab===t?600:400 }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* PROFILE TAB */}
      {tab === "profile" && (
        <div style={{ flex:1, overflowY:"auto", padding:16, background:cream }}>
          <div style={{ maxWidth:580, margin:"0 auto" }}>

            {/* Family sale callout */}
            <div style={{ background:"#fff8e8", border:"1px solid #e8c060", borderRadius:12, padding:16, marginBottom:14 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#8a6520", marginBottom:8 }}>⚡ About This Transaction</div>
              <div style={{ fontSize:12, color:"#5a4a20", lineHeight:1.8 }}>
                <strong>Type:</strong> Non-Arm's-Length Family Sale (Siblings)<br/>
                <strong>Gift of Equity:</strong> You can sell below market value — the difference becomes the buyer's down payment<br/>
                <strong>Appraisal:</strong> Lender will order a full independent appraisal<br/>
                <strong>Extra Docs Required:</strong> Gift of equity letter + relationship explanation letter
              </div>
            </div>

            {/* Profile grid */}
            <div style={{ background:"#fff", borderRadius:12, padding:16, boxShadow:"0 2px 12px rgba(0,0,0,0.07)", marginBottom:14 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#1a1a2e", marginBottom:12 }}>Buyer's Financial Profile</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {Object.entries(CLIENT_PROFILE).map(([k,v]) => (
                  <div key={k} style={{ background:"#f8f5ee", border:"1px solid #d4c090", borderRadius:8, padding:"8px 12px" }}>
                    <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.7px", color:"#8892a0", marginBottom:3 }}>{PROFILE_LABELS[k]||k}</div>
                    <div style={{ fontSize:12, color:"#1a1a2e", fontWeight:500, lineHeight:1.4 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggested questions */}
            <div style={{ background:"#fff", borderRadius:12, padding:16, boxShadow:"0 2px 12px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#1a1a2e", marginBottom:10 }}>💡 Questions to Ask Maxwell</div>
              {SUGGESTED.map((q,i) => (
                <button key={i} onClick={()=>{setTab("chat");setTimeout(()=>send(q),100);}} style={{ display:"block",width:"100%",textAlign:"left",background:"rgba(201,168,76,0.06)",border:"1px solid rgba(201,168,76,0.2)",borderRadius:8,padding:"8px 12px",marginBottom:6,cursor:"pointer",fontFamily:"inherit",fontSize:12,color:"#3a2e10",lineHeight:1.5 }}>
                  → {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CHAT TAB */}
      {tab === "chat" && (
        <>
          <div ref={chatRef} style={{ flex:1, overflowY:"auto", padding:16, display:"flex", flexDirection:"column", gap:14, background:cream }}>
            {messages.map((m,i) => (
              <div key={i} style={{ display:"flex", gap:8, flexDirection:m.role==="user"?"row-reverse":"row", alignSelf:m.role==="user"?"flex-end":"flex-start", maxWidth:"92%" }}>
                <div style={{ width:28,height:28,borderRadius:"50%",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:m.role==="assistant"?13:10,fontWeight:700,background:m.role==="assistant"?"linear-gradient(135deg,#c9a84c,#8a6520)":"#1e2f45",color:m.role==="user"?cream:"unset",border:m.role==="user"?"1px solid rgba(201,168,76,0.3)":"none" }}>
                  {m.role==="assistant"?"🎩":"You"}
                </div>
                <div style={{ padding:"10px 14px",fontSize:13,lineHeight:1.75,borderRadius:m.role==="assistant"?"4px 14px 14px 14px":"14px 4px 14px 14px",background:m.role==="assistant"?"#fff":"#e8dfc8",color:"#1a1a2e",boxShadow:"0 2px 8px rgba(0,0,0,0.07)",border:m.role==="user"?"1px solid #c9b97a":"none",fontWeight:m.role==="user"?500:400 }}
                  dangerouslySetInnerHTML={{ __html:fmt(m.text) }} />
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex",gap:8,alignItems:"center" }}>
                <div style={{ width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#c9a84c,#8a6520)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13 }}>🎩</div>
                <div style={{ background:"#fff",padding:"10px 16px",borderRadius:"4px 14px 14px 14px",display:"flex",gap:4,alignItems:"center",boxShadow:"0 2px 8px rgba(0,0,0,0.07)" }}>
                  {[0,0.2,0.4].map((d,i)=>(
                    <div key={i} style={{ width:6,height:6,background:gold,borderRadius:"50%",animation:`bounce 1.2s ${d}s infinite` }} />
                  ))}
                </div>
              </div>
            )}
            {messages.length <= 1 && !loading && (
              <div style={{ marginTop:8 }}>
                <div style={{ fontSize:11, color:"#8892a0", marginBottom:8, textAlign:"center" }}>— Tap a question to get started —</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {SUGGESTED.slice(0,6).map((q,i) => (
                    <button key={i} onClick={()=>send(q)} style={{ background:"#e8dfc8",border:"1px solid #b8a060",color:"#3a2e10",fontSize:11,padding:"6px 12px",borderRadius:16,cursor:"pointer",fontFamily:"inherit",fontWeight:600,textAlign:"left" }}>
                      {q.length>44?q.slice(0,44)+"…":q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ padding:"10px 14px", borderTop:"1px solid rgba(201,168,76,0.2)", background:"rgba(13,27,42,0.98)", display:"flex", gap:8, alignItems:"flex-end", flexShrink:0 }}>
            <textarea
              value={input}
              onChange={e=>{setInput(e.target.value);e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,90)+"px";}}
              onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send(input);}}}
              placeholder="Ask Maxwell anything about the buyer or this family sale..."
              rows={1}
              style={{ flex:1,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(201,168,76,0.25)",borderRadius:10,padding:"10px 14px",color:cream,fontFamily:"inherit",fontSize:13,resize:"none",outline:"none",lineHeight:1.5,minHeight:42,maxHeight:90 }}
            />
            <button onClick={()=>send(input)} disabled={loading||!input.trim()} style={{ width:42,height:42,borderRadius:10,background:"linear-gradient(135deg,#c9a84c,#8a6520)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,opacity:loading||!input.trim()?0.35:1 }}>
              <svg viewBox="0 0 24 24" width={16} height={16} fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
        </>
      )}

      <div style={{ fontSize:9,color:"rgba(245,240,232,0.2)",textAlign:"center",padding:"3px 14px 5px",background:"rgba(13,27,42,0.98)",flexShrink:0 }}>
        Educational guidance only — not official financial, legal, or tax advice. Consult licensed professionals for your specific situation.
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:rgba(201,168,76,0.3);border-radius:2px}
        textarea::placeholder{color:rgba(245,240,232,0.3)}
      `}</style>
    </div>
  );
}
