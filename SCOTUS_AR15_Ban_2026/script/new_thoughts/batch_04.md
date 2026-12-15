# New Thoughts — Batch 04

<!-- NEW at=8.75 thread=L notes= action=add -->
Emmanuel Theodore (00:09)
<!-- VISUAL: lean:Amendment -->
We wrote the Second Amendment in Lean, a proof assistant that checks logic the way a compiler checks code. In the code, the people, Arms, and infringed each become a name, and no valid law may infringe the right. Lean then proves the first consequence: a law that infringes is void. <!-- SOURCE: formal/Formal/Amendment.lean#L22-L48 --> Look at the militia clause. The sentence itself says the militia is necessary. Read it as a reason or a condition, and the command comes out the same. A militia-only reading is a weaker, different rule. <!-- SOURCE: formal/Formal/Amendment.lean#L60-L79 --> Lean cannot prove a constitution is wise, and the text leaves infringed undefined. Your opinions, Justices, fill it in. <!-- SOURCE: formal/Formal/Amendment.lean#L11-L13 --> Downstream, our proofs about the right import this sentence. <!-- SOURCE: formal/Formal/Amendment.lean#L7-L9 --> <!-- SOURCE: formal/Formal/SecondAmendment.lean#L18 -->

<!-- NEW at=5365.41 thread=L notes= action=add -->
Emmanuel Theodore (89:25)
<!-- VISUAL: lean:T1 -->
Now import the amendment into that OR rule. Lean builds a world where the amendment still holds, word for word, and one valid law bans every arm, even arms in common use. The right stays on paper and protects nothing. <!-- SOURCE: formal/Formal/SecondAmendment.lean#L146-L157 --> Restore the AND. Count common use nationally. Accept two premises: the AR-fifteen is an arm in common use, and dangerous-and-unusual is the only historical ground for banning a class of arms. Then the ban is void. The States dispute that second premise. <!-- SOURCE: formal/Formal/Amendment.lean#L86-L103 --> <!-- SOURCE: formal/Formal/SecondAmendment.lean#L122-L129 -->
