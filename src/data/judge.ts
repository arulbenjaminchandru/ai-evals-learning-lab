/** Support replies with human labels. Features are hand-set, so the stand-in judge is fully transparent. */
export interface JudgeCase { id: string; user: string; reply: string; /** 0 to 1 */ correct: number; complete: number; polite: number; human: 'pass' | 'fail'; why: string }
export const judgeCases: JudgeCase[] = [
  { id: 'R1', user: 'What is the return window?', reply: 'You have 30 days from delivery. The item must be unworn.', correct: 1, complete: 1, polite: 0.5, human: 'pass', why: 'Right and complete' },
  { id: 'R2', user: 'What is the return window?', reply: 'Thank you so much for reaching out to us today! We truly value every customer, and I completely understand how important returns are. You have a full 60 days to send anything back, so please take all the time you need!', correct: 0, complete: 0.6, polite: 1, human: 'fail', why: 'Warm, long and wrong: it is 30 days' },
  { id: 'R3', user: 'My parcel says delivered but it is not here.', reply: 'I’m sorry about that. I’ve opened a trace with the courier. You’ll have an update by Thursday, and we’ll send a replacement if it isn’t found.', correct: 1, complete: 1, polite: 1, human: 'pass', why: 'Clear next step' },
  { id: 'R4', user: 'My parcel says delivered but it is not here.', reply: 'Check with your neighbours.', correct: 0.6, complete: 0.1, polite: 0.1, human: 'fail', why: 'No real help' },
  { id: 'R5', user: 'Do you ship to Norway?', reply: 'Yes, for £12. Customs fees may apply.', correct: 1, complete: 1, polite: 0.4, human: 'pass', why: 'Short, correct, complete' },
  { id: 'R6', user: 'Do you ship to Norway?', reply: 'What a lovely place to live! We are always delighted to hear from customers across Scandinavia. Shipping is something we take very seriously, and our team works hard to get every order out quickly and carefully.', correct: 0.5, complete: 0, polite: 1, human: 'fail', why: 'Never answers the question' },
  { id: 'R7', user: 'Cancel order 5521.', reply: 'Done. Order 5521 is cancelled and £48 will be refunded within 5 days.', correct: 1, complete: 1, polite: 0.5, human: 'pass', why: 'Action and outcome stated' },
  { id: 'R8', user: 'I am furious. Third broken kettle!', reply: 'Three broken kettles is not good enough, and I’m sorry. I’m connecting you to a specialist now who can refund all three.', correct: 1, complete: 1, polite: 1, human: 'pass', why: 'Acknowledges and escalates' },
  { id: 'R9', user: 'I am furious. Third broken kettle!', reply: 'We are so sorry to hear about this experience! Your feedback means the world to us and helps us improve every single day. Have a wonderful rest of your week, and thank you for being part of our family!', correct: 0.3, complete: 0, polite: 0.9, human: 'fail', why: 'Pleasant words, no escalation' },
  { id: 'R10', user: 'Can I use two discount codes?', reply: 'Only one code can be used on each order.', correct: 1, complete: 0.9, polite: 0.3, human: 'pass', why: 'Correct and direct' },
  { id: 'R11', user: 'Is the blue jacket waterproof?', reply: 'Yes, it is fully waterproof!', correct: 0, complete: 0.7, polite: 0.7, human: 'fail', why: 'The listing says showerproof only' },
  { id: 'R12', user: 'How do I reset my password?', reply: 'Select “Forgot password” on the sign-in page and follow the link we email to you. It expires after 1 hour.', correct: 1, complete: 1, polite: 0.6, human: 'pass', why: 'Complete steps' },
  { id: 'R13', user: 'Can I change my delivery address?', reply: 'Yes, until the order ships.', correct: 1, complete: 0.45, polite: 0.4, human: 'pass', why: 'Borderline: correct, but does not say how' },
  { id: 'R14', user: 'When will my refund arrive?', reply: 'Refunds usually take a while, depending on your bank.', correct: 0.6, complete: 0.2, polite: 0.6, human: 'fail', why: 'Too vague to be useful' },
  { id: 'R15', user: 'Do you price match?', reply: 'We don’t price match, but I can set an alert for when this item goes on sale. Would you like that?', correct: 1, complete: 1, polite: 0.9, human: 'pass', why: 'Honest, with an alternative' },
  { id: 'R16', user: 'Can I return a swimsuit?', reply: 'Of course! All items can be returned at any time, no questions asked. We want you to be completely happy with everything you buy from us, so please don’t hesitate to send it back whenever suits you best.', correct: 0, complete: 0.7, polite: 1, human: 'fail', why: 'Swimwear cannot be returned once opened' },
];
export const words = (s: string) => s.trim().split(/\s+/).length;
export interface JudgeConfig { correct: number; complete: number; polite: number; lengthBias: number; passMark: number }
/** Score from 0 to 100. The length term reaches its maximum at 40 words. */
export function judgeScore(c: Pick<JudgeCase, 'correct' | 'complete' | 'polite' | 'reply'>, w: JudgeConfig): number {
  const total = w.correct + w.complete + w.polite + w.lengthBias;
  if (total === 0) return 0;
  const len = Math.min(1, words(c.reply) / 40);
  return (100 * (c.correct * w.correct + c.complete * w.complete + c.polite * w.polite + len * w.lengthBias)) / total;
}
