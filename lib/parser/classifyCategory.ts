// Step 3 (fallback): category inference for merchants not in the lexicon.
// Known merchants already carry a category from canonicalizeMerchant; this
// catches the long tail with keyword heuristics before we'd reach for the LLM.

const KEYWORD_RULES: Array<[RegExp, string]> = [
  [/coffee|chai|cafe|tea|barista/i, "Coffee"],
  [/kfc|mcdonald|burger|pizza|cafeteria|food|restaurant|optp|biryani|shawarma/i, "Food"],
  [/cinema|movie|netflix|game|spotify|entertain/i, "Entertainment"],
  [/uber|careem|indrive|yango|bykea|transport|fuel|petrol|metro/i, "Transport"],
  [/miniso|store|mart|mall|shop|lifestyle/i, "Lifestyle"],
  [/hemani|bagallery|makeup|cosmetic|beauty|salon|saeed ghani/i, "Beauty"],
  [/book|liberty|school|tuition|course|education|stationery/i, "Education"],
  [/easyload|load|bill|electric|utility|internet|mobile|gas/i, "Utilities"],
  [/transfer|sent|received|ibft/i, "Transfer"],
];

export function classifyCategory(merchantName: string, fallback = "Other"): string {
  for (const [re, cat] of KEYWORD_RULES) {
    if (re.test(merchantName)) return cat;
  }
  return fallback;
}
