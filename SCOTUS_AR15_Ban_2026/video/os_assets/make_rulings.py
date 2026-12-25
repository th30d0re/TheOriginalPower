#!/usr/bin/env python3 -I
"""Build highlight-box assets for Supreme Court opinion quotes.

For each quote in QUOTES: locate the words in the PDF text layer
(pdftotext -bbox-layout), render the page (pdftoppm -r 220 -png), save a
full-page PNG and a context crop (3 lines above/below, full text width), and
append an entry to rulings/rulings.json with normalized boxes. Nothing is drawn
on the images; the video draws the highlight. Quotes spanning two pages emit
<id>_a and <id>_b entries. Quotes that cannot be found as worded go to
MISMATCHES.md.
"""

import glob
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ROOT))
OUT = os.path.join(ROOT, "rulings")
MISMATCHES = os.path.join(ROOT, "MISMATCHES.md")
RENDER_DPI = 220
CONTEXT_LINES = 3
PAD_PTS = 2.0

PDFS = {
    "miller": "research/opinions/miller_307us174.pdf",
    "staples": "research/opinions/staples_511us600.pdf",
    "heller": "research/opinions/heller_554us570.pdf",
    "mcdonald": "research/opinions/mcdonald_561us742.pdf",
    "caetano": "research/opinions/caetano_577us411.pdf",
    # Decision-day copies: the U.S. Reports proofs carry a "Page Proof Pending Publication" watermark.
    # Pins still give the U.S. Reports page; the slip page is different.
    "bruen": "research/opinions/slip/bruen_20-843_slip.pdf",
    "rahimi": "research/opinions/slip/rahimi_22-915_slip.pdf",
    "rahimi_proof": "research/opinions/rahimi_602us680.pdf",  # its quote cites a U.S. Reports page
    "snope": "research/opinions/snope_605us_orders.pdf",
    # U.S. Reports preliminary print (supremecourt.gov 602us1r36_o7kq.pdf), downloaded 2026-12-06.
    "cargill": "research/opinions/cargill_602us406.pdf",
    # 1803 Cranch scan with OCR text layer (long s read as f), from Paper/research/ia_scotus_pdfs.
    "marbury": "research/opinions/marbury_5us137.pdf",
    # U.S. Reports scans from the Library of Congress (tile.loc.gov), downloaded 2026-12-17.
    "deshaney": "research/opinions/deshaney_489us189.pdf",
    "castle": "research/opinions/castle_rock_545us748.pdf",
}

OTC = "opinion of the Court"
QUOTES = [
    dict(id="miller178", case="United States v. Miller", citation="307 U.S. 174",
         pdf="miller", pins=[178], opinion_type=OTC + " (McReynolds, J.)",
         quote="In the absence of any evidence tending to show that possession or use of a "
               "\u201cshotgun having a barrel of less than eighteen inches in length\u201d at this time has some "
               "reasonable relationship to the preservation or efficiency of a well regulated militia, we cannot "
               "say that the Second Amendment guarantees the right to keep and bear such an instrument. Certainly "
               "it is not within judicial notice that this weapon is any part of the ordinary military equipment "
               "or that its use could contribute to the common defense."),
    dict(id="miller179", case="United States v. Miller", citation="307 U.S. 174",
         pdf="miller", pins=[179], opinion_type=OTC + " (McReynolds, J.)",
         quote="And further, that ordinarily when called for service these men were expected to appear bearing "
               "arms supplied by themselves and of the kind in common use at the time."),
    dict(id="staples603", case="Staples v. United States", citation="511 U.S. 600",
         pdf="staples", pins=[603], opinion_type=OTC + " (Thomas, J.)",
         quote="The AR-15 is the civilian version of the military\u2019s M-16 rifle, and is, unless modified, a "
               "semiautomatic weapon. The M-16, in contrast, is a selective fire rifle that allows the operator, "
               "by rotating a selector switch, to choose semiautomatic or automatic fire."),
    dict(id="staples611", case="Staples v. United States", citation="511 U.S. 600",
         pdf="staples", pins=[611, 612], opinion_type=OTC + " (Thomas, J.)",
         quote="Of course, we might surely classify certain categories of guns\u2014no doubt including the "
               "machineguns, sawed-off shotguns, and artillery pieces that Congress has subjected to regulation\u2014"
               "as items the ownership of which would have the same quasi-suspect character we attributed to owning "
               "hand grenades in Freed. But precisely because guns falling outside those categories traditionally "
               "have been widely accepted as lawful possessions, their destructive potential, while perhaps even "
               "greater than that of some items we would classify along with narcotics and hand grenades, cannot "
               "be said to put gun owners sufficiently on notice of the likelihood of regulation to justify "
               "interpreting \u00a7 5861(d) as not requiring proof of knowledge of a weapon\u2019s characteristics."),
    dict(id="heller580people", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[580], opinion_type=OTC + " (Scalia, J.)",
         quote="What is more, in all six other provisions of the Constitution that mention \u201cthe people,\u201d the term "
               "unambiguously refers to all members of the political community, not an unspecified subset."),
    dict(id="heller582", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[582], opinion_type=OTC + " (Scalia, J.)",
         quote="Some have made the argument, bordering on the frivolous, that only those arms in existence in the "
               "18th century are protected by the Second Amendment. We do not interpret constitutional rights that "
               "way. Just as the First Amendment protects modern forms of communications, e. g., Reno v. American "
               "Civil Liberties Union, 521 U. S. 844, 849 (1997), and the Fourth Amendment applies to modern forms "
               "of search, e. g., Kyllo v. United States, 533 U. S. 27, 35\u201336 (2001), the Second Amendment "
               "extends, prima facie, to all instruments that constitute bearable arms, even those that were not "
               "in existence at the time of the founding."),
    dict(id="heller597", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[597], opinion_type=OTC + " (Scalia, J.)",
         highlight_phrases=["implies nothing more than the imposition of proper discipline and training",
                            "a well-regulated militia, composed of the body of the people, trained to arms"],
         quote="Finally, the adjective “well-regulated” implies nothing more than the imposition of proper discipline and training. "
               "See Johnson 1619 (“Regulate”: “To adjust by rule or method”); Rawle 121–122; cf. Va. Declaration of Rights § 13 "
               "(1776), in 7 Thorpe 3812, 3814 (referring to “a well-regulated militia, composed of the body of the people, trained to arms”)."),
    dict(id="heller598", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[598], opinion_type=OTC + " (Scalia, J.)",
         quote="simply by taking away the people\u2019s arms, enabling a select militia or standing army to "
               "suppress political opponents."),
    dict(id="heller624", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[624],
         opinion_type=OTC + " (Scalia, J.)",
         quote="We think that Miller\u2019s \u201cordinary military equipment\u201d language must be read in tandem with "
               "what comes after: \u201c[O]rdinarily when called for [militia] service [able-bodied] men were "
               "expected to appear bearing arms supplied by themselves and of the kind in common use at the time.\u201d "
               "307 U. S., at 179. The traditional militia was formed from a pool of men bringing arms \u201cin common "
               "use at the time\u201d for lawful purposes like self-defense."),
    dict(id="heller625", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[625], opinion_type=OTC + " (Scalia, J.)",
         quote="We therefore read Miller to say only that the Second Amendment does not protect those weapons "
               "not typically possessed by law-abiding citizens for lawful purposes, such as short-barreled "
               "shotguns."),
    dict(id="heller626", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[626, 627], opinion_type=OTC + " (Scalia, J.)",
         quote="Although we do not undertake an exhaustive historical analysis today of the full scope of the "
               "Second Amendment, nothing in our opinion should be taken to cast doubt on longstanding prohibitions "
               "on the possession of firearms by felons and the mentally ill, or laws forbidding the carrying of "
               "firearms in sensitive places such as schools and government buildings, or laws imposing conditions "
               "and qualifications on the commercial sale of arms."),
    dict(id="heller626n26", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[627], opinion_type=OTC + " (Scalia, J.)",
         quote="We identify these presumptively lawful regulatory measures only as examples; our list does not "
               "purport to be exhaustive."),
    dict(id="heller627", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[627], opinion_type=OTC + " (Scalia, J.)",
         quote="We also recognize another important limitation on the right to keep and carry arms. Miller said, "
               "as we have explained, that the sorts of weapons protected were those \u201cin common use at the time.\u201d "
               "307 U. S., at 179. We think that limitation is fairly supported by the historical tradition of "
               "prohibiting the carrying of \u201cdangerous and unusual weapons.\u201d"),
    dict(id="heller627m16", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[627], opinion_type=OTC + " (Scalia, J.)",
         quote="It may be objected that if weapons that are most useful in military service\u2014M\u201316 rifles and "
               "the like\u2014may be banned, then the Second Amendment right is completely detached from the prefatory "
               "clause."),
    dict(id="heller628", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[628], opinion_type=OTC + " (Scalia, J.)",
         quote="The handgun ban amounts to a prohibition of an entire class of \u201carms\u201d that is overwhelmingly "
               "chosen by American society for that lawful purpose."),
    dict(id="heller629", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[629], opinion_type=OTC + " (Scalia, J.)",
         quote="It is no answer to say, as petitioners do, that it is permissible to ban the possession of "
               "handguns so long as the possession of other firearms (i. e., long guns) is allowed. It is enough "
               "to note, as we have observed, that the American people have considered the handgun to be the "
               "quintessential self-defense weapon."),
    dict(id="heller629pop", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[629], opinion_type=OTC + " (Scalia, J.)",
         quote="Whatever the reason, handguns are the most popular weapon chosen by Americans for self-defense "
               "in the home, and a complete prohibition of their use is invalid."),
    dict(id="heller634balancing", case="District of Columbia v. Heller", citation="554 U.S. 570",
         pdf="heller", pins=[634], opinion_type=OTC + " (Scalia, J.)",
         quote="We know of no other enumerated constitutional right whose core protection has been subjected to a "
               "freestanding \u201cinterest-balancing\u201d approach."),
    dict(id="mcdonald750", case="McDonald v. City of Chicago", citation="561 U.S. 742",
         pdf="mcdonald", pins=[750], opinion_type=OTC + " (Alito, J.)",
         quote="Applying the standard that is well established in our case law, we hold that the Second Amendment "
               "right is fully applicable to the States."),
    dict(id="mcdonald767", case="McDonald v. City of Chicago", citation="561 U.S. 742",
         pdf="mcdonald", pins=[767], opinion_type=OTC + " (Alito, J.)",
         quote="Self-defense is a basic right, recognized by many legal systems from ancient times to the present "
               "day, and in Heller, we held that individual self-defense is \u201cthe central component\u201d of the "
               "Second Amendment right."),
    dict(id="caetano411", case="Caetano v. Massachusetts", citation="577 U.S. 411",
         pdf="caetano", pins=[411, 412], opinion_type="per curiam",
         quote="The Court has held that \u201cthe Second Amendment extends, prima facie, to all instruments that "
               "constitute bearable arms, even those that were not in existence at the time of the founding,\u201d "
               "District of Columbia v. Heller, 554 U. S. 570, 582 (2008), and that this \u201cSecond Amendment right "
               "is fully applicable to the States,\u201d McDonald v. Chicago, 561 U. S. 742, 750 (2010)."),
    dict(id="caetano417", case="Caetano v. Massachusetts", citation="577 U.S. 411",
         pdf="caetano", pins=[417],
         opinion_type="concurrence (Alito, J., joined by Thomas, J.)",
         quote="The Supreme Judicial Court\u2019s holding that stun guns may be banned as \u201cdangerous and unusual "
               "weapons\u201d fares no better. As the per curiam opinion recognizes, this is a conjunctive test: A "
               "weapon may not be banned unless it is both dangerous and unusual."),
    dict(id="caetano420", case="Caetano v. Massachusetts", citation="577 U.S. 411",
         pdf="caetano", pins=[420],
         opinion_type="concurrence (Alito, J., joined by Thomas, J.)",
         quote="As the foregoing makes clear, the pertinent Second Amendment inquiry is whether stun guns are "
               "commonly possessed by law-abiding citizens for lawful purposes today."),
    dict(id="caetano420b", case="Caetano v. Massachusetts", citation="577 U.S. 411",
         pdf="caetano", pins=[420],
         opinion_type="concurrence (Alito, J., joined by Thomas, J.)",
         quote="The more relevant statistic is that \u201c[h]undreds of thousands of Tasers and stun guns have been "
               "sold to private citizens,\u201d who it appears may lawfully possess them in 45 States."),
    dict(id="caetano420c", case="Caetano v. Massachusetts", citation="577 U.S. 411",
         pdf="caetano", pins=[420],
         opinion_type="concurrence (Alito, J., joined by Thomas, J.)",
         quote="see also Brief in Opposition 11 (acknowledging that \u201capproximately 200,000 civilians owned "
               "stun guns\u201d as of 2009)."),
    dict(id="bruen17", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[17], opinion_type=OTC + " (Thomas, J.)",
         quote="In keeping with Heller, we hold that when the Second Amendment\u2019s plain text covers an "
               "individual\u2019s conduct, the Constitution presumptively protects that conduct. To justify its "
               "regulation, the government may not simply posit that the regulation promotes an important interest. "  # <!-- antithesis-ok: verbatim quote, Bruen 597 U.S. 17 -->
               "Rather, the government must demonstrate that the regulation is consistent with this Nation\u2019s "
               "historical tradition of firearm regulation. Only if a firearm regulation is consistent with this "
               "Nation\u2019s historical tradition may a court conclude that the individual\u2019s conduct falls outside "
               "the Second Amendment\u2019s \u201cunqualified command.\u201d Konigsberg v. State Bar of Cal., 366 U. S. "
               "36, 50, n. 10 (1961)."),
    dict(id="bruen29", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[29], opinion_type=OTC + " (Thomas, J.)",
         quote="While we do not now provide an exhaustive survey of the features that render regulations "
               "relevantly similar under the Second Amendment, we do think that Heller and McDonald point toward "
               "at least two metrics: how and why the regulations burden a law-abiding citizen\u2019s right to armed "
               "self-defense."),
    dict(id="bruen30", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[30], opinion_type=OTC + " (Thomas, J.)",
         quote="On the other hand, analogical reasoning requires only that the government identify a "
               "well-established and representative historical analogue, not a historical twin."),
    dict(id="bruen34", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[34], opinion_type=OTC + " (Thomas, J.)",
         quote="We categorize these historical sources because, when it comes to interpreting the Constitution, "
               "not all history is created equal. \u201cConstitutional rights are enshrined with the scope they were "
               "understood to have when the people adopted them.\u201d Heller, 554 U. S., at 634\u2013635 (emphasis "
               "added). The Second Amendment was adopted in 1791; the Fourteenth in 1868."),
    dict(id="bruen37", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[37, 38], opinion_type=OTC + " (Thomas, J.)",
         quote="We also acknowledge that there is an ongoing scholarly debate on whether courts should primarily "
               "rely on the prevailing understanding of an individual right when the Fourteenth Amendment was "
               "ratified in 1868 when defining its scope (as well as the scope of the right against the Federal "
               "Government)."),
    dict(id="bruen58black", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[58], pin_note="files give no pin; printed page read from PDF",
         opinion_type=OTC + " (Thomas, J.)",
         quote="And one scholar who canvassed 19th-century newspapers\u2014which routinely reported on local "
               "judicial matters\u2014found only a handful of other examples in Massachusetts and the District of "
               "Columbia, all involving black defendants who may have been targeted for selective or pretextual "
               "enforcement."),
    dict(id="bruen58reed", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[58], pin_note="files give no pin; printed page read from PDF",
         opinion_type=OTC + " (Thomas, J.)",
         quote="That is surely too slender a reed on which to hang a historical tradition of restricting the "
               "right to public carry."),
    dict(id="rahimi691", case="United States v. Rahimi", citation="602 U.S. 680",
         pdf="rahimi", pins=[691, 692], opinion_type=OTC + " (Roberts, C.J.)",
         quote="Nevertheless, some courts have misunderstood the methodology of our recent Second Amendment "
               "cases. These precedents were not meant to suggest a law trapped in amber."),
    dict(id="rahimi692n1", case="United States v. Rahimi", citation="602 U.S. 680",
         pdf="rahimi", pins=[692], opinion_type=OTC + " (Roberts, C.J.)",
         quote="We also recognized in Bruen the \u201congoing scholarly debate on whether courts should primarily "
               "rely on the prevailing understanding of an individual right when the Fourteenth Amendment was "
               "ratified in 1868 when defining its scope (as well as the scope of the right against the Federal "
               "Government).\u201d 597 U. S., at 37. We explained that under the circumstances, resolving the dispute "
               "was unnecessary to decide the case. Id., at 37\u201338. The same is true here."),
    dict(id="rahimi740barrett", case="United States v. Rahimi", citation="602 U.S. 680",
         pdf="rahimi", pins=[740], opinion_type="concurrence (Barrett, J.)",
         quote="To be sure, a court must be careful not to read a principle at such a high level of generality "
               "that it waters down the right."),
    dict(id="rahimi741jackson", case="United States v. Rahimi", citation="602 U.S. 680",
         pdf="rahimi_proof", pins=[741], opinion_type="concurrence (Jackson, J.)",
         quote="Make no mistake: Today\u2019s effort to clear up \u201cmisunderst[andings],\u201d ante, at 691, is a "
               "tacit admission that lower courts are struggling. In my view, the blame may lie with us, not with "
               "them."),
    dict(id="rahimi742jackson", case="United States v. Rahimi", citation="602 U.S. 680",
         pdf="rahimi", pins=[742], opinion_type="concurrence (Jackson, J.)",
         quote="The message that lower courts are sending now in Second Amendment cases could not be clearer. "
               "They say there is little method to Bruen\u2019s madness."),
    dict(id="snope982", case="Snope v. Brown", citation="605 U.S. 982",
         pdf="snope", pins=[982],
         opinion_type="statement respecting denial of certiorari (Kavanaugh, J.)",
         quote="The Court\u2019s later Second Amendment decisions in Bruen and Rahimi did not disturb the "
               "historically based \u201ccommon use\u201d test with respect to the possession of particular weapons."),
    dict(id="deshaney197", case="DeShaney v. Winnebago County", citation="489 U.S. 189",
         pdf="deshaney", pins=[197], opinion_type=OTC + " (Rehnquist, C. J.)",
         quote="As a general matter, then, we conclude that a State's failure to protect an individual against "
               "private violence simply does not constitute a violation of the Due Process Clause."),
    dict(id="castle768", case="Town of Castle Rock v. Gonzales", citation="545 U.S. 748",
         pdf="castle", pins=[768], opinion_type=OTC + " (Scalia, J.)",
         quote="We conclude, therefore, that respondent did not, for purposes of the Due Process Clause, have a "
               "property interest in police enforcement of the restraining order against her husband."),
    dict(id="cargill415", case="Garland v. Cargill", citation="602 U.S. 406",
         pdf="cargill", pins=[415], opinion_type=OTC + " (Thomas, J.)",
         quote="With or without a bump stock, a shooter must release and reset the trigger between every shot."),
    dict(id="cargill429", case="Garland v. Cargill", citation="602 U.S. 406",
         pdf="cargill", pins=[429],
         opinion_type="concurring opinion (Alito, J.)",
         quote="There is a simple remedy for the disparate treatment of bump stocks and machineguns. Congress can "
               "amend the law\u2014and perhaps would have done so already if ATF had stuck with its earlier "
               "interpretation. Now that the situation is clear, Congress can act."),
    dict(id="snope982ar15", case="Snope v. Brown", citation="605 U.S. 982",
         pdf="snope", pins=[982],
         opinion_type="statement respecting denial of certiorari (Kavanaugh, J.)",
         quote="This case primarily concerns Maryland\u2019s ban on the AR\u201315, a semi-automatic rifle. Americans "
               "today possess an estimated 20 to 30 million AR\u201315s. And AR\u201315s are legal in 41 of the 50 "
               "States, meaning that the States such as Maryland that prohibit AR\u201315s are something of an "
               "outlier."),
    dict(id="snope983distinct", case="Snope v. Brown", citation="605 U.S. 982",
         pdf="snope", pins=[982, 983],
         opinion_type="statement respecting denial of certiorari (Kavanaugh, J.)",
         quote="Under this Court\u2019s Second Amendment precedents, moreover, it can be analytically difficult to "
               "distinguish the AR\u201315s at issue here from the handguns at issue in Heller. AR\u201315s are "
               "semi-automatic, but so too are most handguns. (Semi-automatic handguns and rifles are distinct "
               "from automatic firearms such as the M\u201316 automatic rifle used by the military.)"),
    dict(id="snope983soon", case="Snope v. Brown", citation="605 U.S. 982",
         pdf="snope", pins=[983],
         opinion_type="statement respecting denial of certiorari (Kavanaugh, J.)",
         quote="in my view, this Court should and presumably will address the AR\u201315 issue soon, in the next "
               "Term or two."),
    dict(id="marbury180", case="Marbury v. Madison", citation="5 U.S. (1 Cranch) 137",
         pdf="marbury", pins=[180], opinion_type=OTC + " (Marshall, C.J.)",
         # Matched against the scan's OCR spelling; the printed words read "a law repugnant to the constitution is void".
         quote="a law repugnant to. the conftitution is void"),
    dict(id="bruen26lawabiding", case="New York State Rifle & Pistol Ass\u2019n v. Bruen", citation="597 U.S. 1",
         pdf="bruen", pins=[26], opinion_type=OTC + " (Thomas, J.)",
         quote="surely elevates above all other interests the right of law-abiding, responsible citizens to "
               "use arms\u201d for self-defense. Heller, 554 U. S., at 635. It is this"),  # tail makes it unique vs the syllabus ("at 635. Pp.")
]

# ---------------------------------------------------------------------------

LIG = {"\ufb00": "ff", "\ufb01": "fi", "\ufb02": "fl", "\ufb03": "ffi",
       "\ufb04": "ffl", "\ufb05": "st", "\ufb06": "st"}


def fix_lig(s):
    for k, v in LIG.items():
        s = s.replace(k, v)
    return s


def norm_key(tok):
    """Normalize a token: strip soft hyphens, expand ligature glyphs, drop all
    non-alphanumerics, fold dropped fi/fl ligature letters (supremecourt.gov
    text layers omit them)."""
    t = tok.replace("\u00ad", "")
    for k, v in LIG.items():
        t = t.replace(k, v)
    t = t.lower()
    t = "".join(ch for ch in t if ch.isalnum())
    t = t.replace("fi", "f").replace("fl", "f")
    return t


def cand_set(tok):
    """Candidate keys for an extracted token. Adds a footnote-marker-free
    variant when digits are glued after letters (e.g. 'day,15')."""
    c = norm_key(tok)
    out = {c} if c else set()
    if c and not c.isdigit() and c[-1].isdigit():
        s = c.rstrip("0123456789")
        if s:
            out.add(s)
    return out


def stored_keys(quote):
    keys = []
    for tok in quote.split():
        k = norm_key(tok)
        if k:
            keys.append(k)
    return keys


class Token:
    __slots__ = ("raw", "cands", "page", "line", "box")

    def __init__(self, raw, cands, page, line, box):
        self.raw = raw
        self.cands = cands
        self.page = page
        self.line = line
        self.box = box


WORD_RE = re.compile(
    r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>')
PAGE_RE = re.compile(r'<page width="([\d.]+)" height="([\d.]+)"')


def unescape(s):
    return (s.replace("&quot;", "\u201d").replace("&amp;", "&")
             .replace("&lt;", "<").replace("&gt;", ">").replace("&apos;", "'"))


def parse_bbox_ordered(xml):
    """Same as parse_bbox but assigns token line indexes AFTER sorting lines."""
    pages = []
    tokens = []
    page_chunks = re.split(r'<page ', xml)[1:]
    for pi, chunk in enumerate(page_chunks):
        m = PAGE_RE.search("<page " + chunk[:300])
        width, height = float(m.group(1)), float(m.group(2))
        lines = []
        for lm in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',
                              chunk, re.S):
            lbox = tuple(float(x) for x in lm.groups()[:4])
            words = [(tuple(float(x) for x in wm.groups()[:4]), unescape(wm.group(5)))
                     for wm in WORD_RE.finditer(lm.group(5))]
            lines.append({"box": lbox, "words": words})
        lines.sort(key=lambda l: (l["box"][1], l["box"][0]))
        for li, l in enumerate(lines):
            for wbox, raw in l["words"]:
                tokens.append(Token(raw, cand_set(raw), pi, li, wbox))
        pages.append({"width": width, "height": height, "lines": lines})
    return pages, tokens


def get_bbox(pdf_rel):
    """Cache pdftotext -bbox-layout parse per pdf."""
    path = os.path.join(REPO, pdf_rel)
    out = subprocess.run(["pdftotext", "-bbox-layout", path, "-"],
                         capture_output=True, text=True).stdout
    return parse_bbox_ordered(out)




def try_consume_strict(tokens, keys, j):
    """Consume keys contiguously from token index j: direct hits, adjacent
    merges (hyphenated line break), skipping short footnote markers. Returns
    consumed token indexes, or None."""
    i, k = 0, j
    used = []
    n = len(tokens)
    while i < len(keys):
        if k >= n:
            return None
        t = tokens[k]
        if keys[i] in t.cands:
            used.append(k)
            k += 1
            i += 1
            continue
        if k + 1 < n and norm_key(t.raw + tokens[k + 1].raw) == keys[i]:
            used.extend([k, k + 1])
            k += 2
            i += 1
            continue
        if t.raw.isdigit() and len(t.raw) <= 2:
            k += 1
            continue
        return None
    return used


def try_consume_tolerant(tokens, keys, j, max_gaps=2, max_skip=600):
    """Like strict, but allows up to max_gaps interruptions (footnote blocks,
    page headers/footers) of up to max_skip tokens each, and merges words
    hyphenated across a page break ('impos-' at a page bottom, 'ing' at the
    next page top). Returns consumed token indexes, or None."""
    i, k = 0, j
    gaps = 0
    used = []
    n = len(tokens)
    while i < len(keys):
        if k >= n:
            return None
        t = tokens[k]
        if keys[i] in t.cands:
            used.append(k)
            k += 1
            i += 1
            continue
        if k + 1 < n and norm_key(t.raw + tokens[k + 1].raw) == keys[i]:
            used.extend([k, k + 1])
            k += 2
            i += 1
            continue
        if gaps >= max_gaps:
            return None
        nk = norm_key(t.raw)
        prefix = bool(nk) and len(nk) < len(keys[i]) and keys[i].startswith(nk)
        found = None
        for s in range(k + 1, min(n, k + 1 + max_skip)):
            if keys[i] in tokens[s].cands:
                found = [s]
                break
            if prefix and norm_key(t.raw + tokens[s].raw) == keys[i]:
                found = [k, s]
                break
        if not found:
            return None
        gaps += 1
        used.extend(found)
        k = found[-1] + 1
        i += 1
    return used


def find_match(tokens, keys):
    for tolerant in (False, True):
        for j in range(len(tokens)):
            if keys[0] in tokens[j].cands or (
                    j + 1 < len(tokens)
                    and norm_key(tokens[j].raw + tokens[j + 1].raw) == keys[0]):
                used = (try_consume_tolerant(tokens, keys, j) if tolerant
                        else try_consume_strict(tokens, keys, j))
                if used:
                    return used
    return None


def render_page(pdf_rel, pdf_page):
    path = os.path.join(REPO, pdf_rel)
    tmpdir = tempfile.mkdtemp()
    prefix = os.path.join(tmpdir, "pg")
    subprocess.run(["pdftoppm", "-r", str(RENDER_DPI), "-png",
                    "-f", str(pdf_page), "-l", str(pdf_page), path, prefix],
                   check=True, capture_output=True)
    return glob.glob(prefix + "-*.png")[0]


def read_printed_page(pages, tokens, pdf_page, pin, page_png):
    """Find the printed page number on the page. Prefer the text layer; fall
    back to tesseract OCR on the rendered header/footer strips."""
    w = pages[pdf_page - 1]["width"]
    h = pages[pdf_page - 1]["height"]
    top = h * 0.21
    bot = h * 0.90
    for t in tokens:
        if t.page != pdf_page - 1 or not t.raw.isdigit():
            continue
        if int(t.raw) != pin:
            continue
        y = t.box[1]
        if y < top or y > bot:
            return "text"
    # OCR fallback
    try:
        from PIL import Image
        im = Image.open(page_png)
        pw, ph = im.size
        strips = [(0, 0, pw, int(ph * 0.15)), (0, int(ph * 0.88), pw, ph)]
        for box in strips:
            strip = im.crop(box)
            sp = os.path.join(tempfile.mkdtemp(), "strip.png")
            strip.save(sp)
            base = os.path.join(tempfile.mkdtemp(), "ocr")
            subprocess.run(["tesseract", sp, base], capture_output=True)
            txt = open(base + ".txt").read()
            if re.search(r"(?<!\d)%d(?!\d)" % pin, txt):
                return "ocr"
    except Exception:
        pass
    return "missing"


def line_boxes(tokens, used, page_idx):
    """Group matched tokens on a pdf page by line; one union box per line."""
    by_line = {}
    for k in used:
        t = tokens[k]
        if t.page != page_idx:
            continue
        by_line.setdefault(t.line, []).append(t)
    out = []
    for li in sorted(by_line):
        ws = by_line[li]
        x0 = min(w.box[0] for w in ws)
        y0 = min(w.box[1] for w in ws)
        x1 = max(w.box[2] for w in ws)
        y1 = max(w.box[3] for w in ws)
        out.append((li, (x0, y0, x1, y1)))
    return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", nargs="+", help="Regenerate selected quote IDs, preserving other entries")
    args = parser.parse_args()
    os.makedirs(OUT, exist_ok=True)
    try:
        from PIL import Image
    except ImportError:
        sys.exit("Pillow is required")
    bbox_cache = {}
    entries = []
    if args.only:
        unknown = set(args.only) - {q["id"] for q in QUOTES}
        if unknown:
            parser.error("Unknown quote IDs: " + ", ".join(sorted(unknown)))
        existing = os.path.join(OUT, "rulings.json")
        if os.path.exists(existing):
            with open(existing) as f:
                entries = [e for e in json.load(f) if e["id"] not in args.only]
    mismatches = []
    pin_notes = []

    for q in QUOTES:
        if args.only and q["id"] not in args.only:
            continue
        pdf_rel = PDFS[q["pdf"]]
        if pdf_rel not in bbox_cache:
            bbox_cache[pdf_rel] = get_bbox(pdf_rel)
        pages, tokens = bbox_cache[pdf_rel]
        keys = stored_keys(q["quote"])
        used = find_match(tokens, keys)
        if not used:
            # extract printed context near the pin for the report
            ctx = printed_context(pdf_rel, q["pins"][0])
            mismatches.append(dict(q, printed=ctx))
            continue
        match_pages = sorted(set(tokens[k].page for k in used))
        if len(match_pages) > 2:
            mismatches.append(dict(q, printed="MATCH SPANS MORE THAN TWO PAGES"))
            continue
        part_ids = [q["id"]] if len(match_pages) == 1 else [q["id"] + "_a", q["id"] + "_b"]
        for pi, pidx in enumerate(match_pages):
            pin = q["pins"][pi] if pi < len(q["pins"]) else q["pins"][-1]
            pdf_page = pidx + 1
            page_png = render_page(pdf_rel, pdf_page)
            im = Image.open(page_png)
            pw, ph = im.size
            pdoc = pages[pidx]
            sx, sy = pw / pdoc["width"], ph / pdoc["height"]
            part_used = [k for k in used if tokens[k].page == pidx]
            part_quote = " ".join(
                fix_lig(tokens[k].raw.replace("\u00ad", "")) for k in part_used)
            lb = line_boxes(tokens, used, pidx)
            highlighted = used
            if q.get("highlight_phrases"):
                highlighted = []
                for phrase in q["highlight_phrases"]:
                    hits = find_match(tokens, stored_keys(phrase))
                    if not hits or not set(hits).issubset(set(used)):
                        sys.exit("Highlight phrase falls outside selected quote: " + phrase)
                    highlighted.extend(hits)
            highlights_page = [
                [b[0] / pdoc["width"], b[1] / pdoc["height"],
                 b[2] / pdoc["width"], b[3] / pdoc["height"]] for _, b in line_boxes(tokens, highlighted, pidx)]
            # crop: expand CONTEXT_LINES above/below among the page's lines
            lines = pdoc["lines"]
            li_first = lb[0][0]
            li_last = lb[-1][0]
            c0 = max(0, li_first - CONTEXT_LINES)
            c1 = min(len(lines) - 1, li_last + CONTEXT_LINES)
            y0 = max(0.0, lines[c0]["box"][1] - PAD_PTS)
            y1 = min(pdoc["height"], lines[c1]["box"][3] + PAD_PTS)
            crop_box_page = [0.0, y0 / pdoc["height"], 1.0, y1 / pdoc["height"]]
            cy0, cy1 = crop_box_page[1], crop_box_page[3]
            highlights_crop = [
                [hb[0], (hb[1] - cy0) / (cy1 - cy0),
                 hb[2], (hb[3] - cy0) / (cy1 - cy0)] for hb in highlights_page]
            pid = part_ids[pi]
            page_out = os.path.join(OUT, pid + "_page.png")
            crop_out = os.path.join(OUT, pid + "_crop.png")
            im.save(page_out)
            im.crop((0, int(y0 * sy), pw, min(ph, int(y1 * sy) + 1))).save(crop_out)
            src = read_printed_page(pages, tokens, pdf_page, pin, page_out)
            entries.append(dict(
                id=pid, case=q["case"], citation=q["citation"],
                opinion_type=q["opinion_type"], pin=pin,
                pin_note=q.get("pin_note"), printed_page=pin,
                printed_page_source=src,
                pdf_file=pdf_rel, pdf_page=pdf_page,
                quote=part_quote, quote_as_filed=q["quote"],
                page_image=os.path.relpath(page_out, ROOT),
                crop_image=os.path.relpath(crop_out, ROOT),
                page_size_px=[pw, ph],
                page_size_pts=[pdoc["width"], pdoc["height"]],
                crop_box_page=crop_box_page,
                highlights_page=highlights_page,
                highlights_crop=highlights_crop,
            ))
            if q.get("pin_note"):
                pin_notes.append((pid, q["pin_note"]))

    if args.only and mismatches:
        sys.exit("Selected quote could not be matched: " + ", ".join(q["id"] for q in mismatches))
    with open(os.path.join(OUT, "rulings.json"), "w") as f:
        json.dump(entries, f, indent=2, ensure_ascii=False)
    if not args.only:
        write_mismatches(mismatches, pin_notes)
    print("entries: %d, mismatches: %d" % (len(entries), len(mismatches)))
    for e in entries:
        print("  %-18s printed %s (%s)  pdf p.%d" % (
            e["id"], e["printed_page"], e["printed_page_source"], e["pdf_page"]))


def printed_context(pdf_rel, pin):
    """Plain text of the page carrying the pin, for the mismatch report."""
    path = os.path.join(REPO, pdf_rel)
    n = int(subprocess.run(["pdfinfo", path], capture_output=True, text=True)
            .stdout.split("Pages:")[1].split()[0])
    best = ""
    for p in range(1, n + 1):
        txt = subprocess.run(["pdftotext", "-f", str(p), "-l", str(p), path, "-"],
                             capture_output=True, text=True).stdout
        if re.search(r"(?<!\d)%d(?!\d)" % pin, txt[:600]):
            return txt.strip()[:1500]
        best = best or txt
    return best.strip()[:1500]


def write_mismatches(mismatches, pin_notes):
    lines = ["# MISMATCHES — wording and attribution audit",
             "",
             "Generated by `make_rulings.py`. Our files' wording is compared against",
             "the official PDFs in `research/opinions/`. The PDF is the authority.",
             ""]
    lines.append("## 1. Quotes not found in the PDF as our files word them")
    lines.append("")
    if not mismatches:
        lines.append("None. Every quote matched the printed text.")
    for m in mismatches:
        lines.append("### %s — %s, %s, pin %s" % (m["id"], m["case"], m["citation"], m["pins"]))
        lines.append("")
        lines.append("Our wording:")
        lines.append("> " + m["quote"])
        lines.append("")
        lines.append("Printed wording (context at the pin page):")
        lines.append("> " + m["printed"].replace("\n", " ")[:1200])
        lines.append("")
    lines.append("")
    lines.append("## 2. Passages our files credit to the Court that are from a concurrence, dissent, or statement")
    lines.append("")
    lines.append(ATTRIBUTION_AUDIT)
    lines.append("")
    lines.append("## 3. Pins that differ from where the words actually print")
    lines.append("")
    if not pin_notes:
        lines.append("None.")
    for pid, note in pin_notes:
        lines.append("- `%s`: %s" % (pid, note))
    lines.append("")
    lines.append("## 4. Sources mentioned but not captured")
    lines.append("")
    lines.append("- *Friedman v. Highland Park*, 577 U.S. 1039 (2015) (Thomas, J., dissenting from denial) is "
                 "pinned in `analysis/precedent_bugs.md` (BUG-08), and no PDF exists under `research/opinions/`. "
                 "Skipped for lack of the source artifact.")
    lines.append("")
    with open(MISMATCHES, "w") as f:
        f.write("\n".join(lines) + "\n")


ATTRIBUTION_AUDIT = """No passage captured here is miscredited in our files to the Court. The audit
checked each non-majority passage against `analysis/precedent_bugs.md` and
`script/script_source.md`:

- `caetano417`, `caetano420`, `caetano420b`, `caetano420c` — these are in
  Justice Alito's *Caetano* concurrence in the judgment (joined only by
  Thomas, J.), not in the per curiam. Our files attribute them correctly
  (BUG-02 "Alito, J., concurring, at 417", BUG-03 "Caetano (Alito) at 420",
  BUG-09; script 04:43 and 10:35). The per curiam itself (`caetano411`) never
  uses the word "conjunctive".
- `rahimi740barrett`, `rahimi741jackson`, `rahimi742jackson` — concurrences.
  The script attributes them to the justices personally ("her Rahimi
  concurrence on page seven forty"; "Justice Jackson ... wrote"), which is
  accurate.
- `snope982`, `snope982ar15`, `snope983distinct`, `snope983soon` — Justice
  Kavanaugh's statement respecting the denial of certiorari in *Snope*. That
  statement binds nobody; only Kavanaugh signed it. precedent_bugs.md BUG-01
  and BUG-08 name Kavanaugh; BUG-03's shorthand "Snope, 605 U.S. at 982"
  cites the same statement. Anything built from these assets must keep the
  "Kavanaugh, J., statement respecting denial" label.
- `mcdonald750` is the majority holding sentence. The closing paragraph at
  561 U.S. 791 ("We therefore hold that the Due Process Clause ...")
  follows Part V, which is a plurality part; it was not captured here. Our
  files do not credit it to the Court.
- The *Snope* Thomas-dissent passages at 605 U.S. 983–989 are a dissent from
  denial; no other justice joined them as Court action. They are not
  captured (they carry no pin in precedent_bugs.md)."""


if __name__ == "__main__":
    main()
