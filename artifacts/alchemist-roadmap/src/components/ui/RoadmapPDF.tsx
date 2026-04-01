import { Document, Page, Text, View, StyleSheet, PDFDownloadLink, Font, Link } from "@react-pdf/renderer";
import type { RoadmapResponse } from "@workspace/api-client-react";
import { Download } from "lucide-react";

Font.register({
  family: "PlayfairDisplay",
  fonts: [
    {
      src: "https://raw.githubusercontent.com/google/fonts/main/ofl/playfairdisplay/static/PlayfairDisplay-Regular.ttf",
      fontWeight: 400,
    },
    {
      src: "https://raw.githubusercontent.com/google/fonts/main/ofl/playfairdisplay/static/PlayfairDisplay-Bold.ttf",
      fontWeight: 700,
    },
  ],
});

Font.register({
  family: "Inter",
  src: "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/static/Inter_18pt-Regular.ttf",
});

const GOLD = "#D4AF37";
const GOLD_DIM = "#9A8B5F";
const GOLD_FAINT = "#D4AF3730";
const BG = "#0A0E17";
const CARD_BG = "#0F1420";
const TEXT = "#D9C789";
const TEXT_DIM = "#B0A070";
const CYAN = "#22D3EE";
const VIOLET = "#A78BFA";
const ROSE = "#FB7185";

function bucketColor(bucket: string) {
  if (bucket === "automation") return CYAN;
  if (bucket === "literacy") return VIOLET;
  return ROSE;
}

function priorityColor(priority: string) {
  if (priority === "high") return "#FF6B6B";
  if (priority === "medium") return GOLD;
  return GOLD_DIM;
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: BG,
    color: TEXT,
    paddingHorizontal: 44,
    paddingVertical: 40,
    fontFamily: "Inter",
  },
  header: {
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: GOLD_FAINT,
    paddingBottom: 14,
  },
  title: {
    fontSize: 22,
    color: GOLD,
    fontFamily: "PlayfairDisplay",
    fontWeight: 700,
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  wisdomInsight: {
    fontSize: 9,
    color: GOLD_DIM,
    fontFamily: "PlayfairDisplay",
    fontStyle: "italic",
    lineHeight: 1.5,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  metaLabel: {
    fontSize: 7,
    color: GOLD_DIM,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  metaValue: {
    fontSize: 10,
    color: GOLD,
    fontFamily: "PlayfairDisplay",
    fontWeight: 700,
  },
  rankBadge: {
    borderWidth: 1,
    borderColor: GOLD_FAINT,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  rankText: {
    fontSize: 7,
    color: GOLD_DIM,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  sectionList: {
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderColor: GOLD_FAINT,
    borderRadius: 3,
    padding: 12,
    backgroundColor: CARD_BG,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  cardPhase: {
    fontSize: 6,
    color: GOLD_DIM,
    textTransform: "uppercase",
    letterSpacing: 2,
    fontFamily: "Inter",
  },
  priorityBadge: {
    fontSize: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontFamily: "Inter",
  },
  cardTitle: {
    fontSize: 11,
    color: TEXT,
    marginBottom: 3,
    fontFamily: "PlayfairDisplay",
    lineHeight: 1.35,
  },
  attribution: {
    fontSize: 7.5,
    color: GOLD_DIM,
    fontStyle: "italic",
    marginBottom: 7,
    fontFamily: "Inter",
  },
  actionRow: {
    flexDirection: "row",
    marginBottom: 3,
    alignItems: "flex-start",
  },
  bullet: {
    fontSize: 7,
    color: GOLD,
    marginRight: 5,
    marginTop: 1,
  },
  action: {
    fontSize: 8.5,
    color: TEXT_DIM,
    lineHeight: 1.45,
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: GOLD_FAINT,
    alignItems: "center",
  },
  bucketDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 4,
  },
  footerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  footerBucket: {
    fontSize: 7,
    color: GOLD_DIM,
    textTransform: "capitalize",
  },
  footerTime: {
    fontSize: 7,
    color: GOLD_DIM,
  },
  refsPage: {
    backgroundColor: BG,
    color: TEXT,
    paddingHorizontal: 44,
    paddingVertical: 40,
    fontFamily: "Inter",
  },
  refsTitle: {
    fontSize: 16,
    color: GOLD,
    fontFamily: "PlayfairDisplay",
    fontWeight: 700,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: GOLD_FAINT,
    paddingBottom: 10,
  },
  refItem: {
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "flex-start",
  },
  refBullet: {
    fontSize: 7,
    color: GOLD,
    marginRight: 6,
    marginTop: 2,
  },
  refContent: {
    flex: 1,
  },
  refTitle: {
    fontSize: 9,
    color: TEXT,
    fontFamily: "Inter",
    lineHeight: 1.4,
  },
  refSource: {
    fontSize: 7,
    color: GOLD_DIM,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 1,
  },
  refUrl: {
    fontSize: 7,
    color: GOLD_DIM,
    marginTop: 1,
  },
  footerTagline: {
    position: "absolute",
    bottom: 20,
    left: 44,
    right: 44,
    fontSize: 7,
    color: `${GOLD}40`,
    textAlign: "center",
    fontFamily: "PlayfairDisplay",
    fontStyle: "italic",
  },
});

function getRank(score: number) {
  if (score < 50) return "Initiate of AI";
  if (score < 80) return "Master Alchemist";
  return "Grand Architect";
}

function RoadmapDocument({ roadmap, wisdomScore }: { roadmap: RoadmapResponse; wisdomScore: number }) {
  const rank = getRank(wisdomScore);

  const allRefs: Array<{ title: string; url: string; source: string }> = [];
  const seenUrls = new Set<string>();
  for (const s of roadmap.sections) {
    for (const ref of s.references ?? []) {
      if (!seenUrls.has(ref.url)) {
        seenUrls.add(ref.url);
        allRefs.push(ref);
      }
    }
  }

  return (
    <Document title="AI Strategy Roadmap" author="The Alchemist's Roadmap">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{roadmap.title || "AI Strategy Roadmap"}</Text>
          {roadmap.wisdomInsight ? (
            <Text style={styles.wisdomInsight}>"{roadmap.wisdomInsight}"</Text>
          ) : null}
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Wisdom Score:</Text>
            <Text style={styles.metaValue}>{wisdomScore}</Text>
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>{rank}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionList}>
          {roadmap.sections.map((section) => (
            <View key={section.id} style={styles.card} wrap={false}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardPhase}>{section.phase} · {section.timeframe}</Text>
                <Text style={[styles.priorityBadge, { color: priorityColor(section.priority) }]}>
                  {section.priority}
                </Text>
              </View>
              <Text style={styles.cardTitle}>{section.title}</Text>
              {section.influencedBy ? (
                <Text style={styles.attribution}>
                  Advised by {section.influencedBy.name}{section.influencedBy.company ? ` · ${section.influencedBy.company}` : ""}
                </Text>
              ) : null}
              {section.actions.map((action, i) => (
                <View key={i} style={styles.actionRow}>
                  <Text style={styles.bullet}>·</Text>
                  <Text style={styles.action}>{action}</Text>
                </View>
              ))}
              <View style={styles.cardFooter}>
                <View style={styles.footerLeft}>
                  <View style={[styles.bucketDot, { backgroundColor: bucketColor(section.bucket) }]} />
                  <Text style={styles.footerBucket}>{section.bucket}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.footerTagline}>
          Generated by The Alchemist's Roadmap — An AI Strategy Quest · {new Date().toLocaleDateString()}
        </Text>
      </Page>

      {allRefs.length > 0 && (
        <Page size="A4" style={styles.refsPage}>
          <Text style={styles.refsTitle}>Source References</Text>
          {allRefs.map((ref, i) => (
            <View key={i} style={styles.refItem}>
              <Text style={styles.refBullet}>·</Text>
              <View style={styles.refContent}>
                <Text style={styles.refTitle}>{ref.title}</Text>
                <Text style={styles.refSource}>{ref.source}</Text>
                {ref.url && ref.url !== "#" ? (
                  <Link src={ref.url} style={styles.refUrl}>{ref.url}</Link>
                ) : null}
              </View>
            </View>
          ))}
          <Text style={styles.footerTagline}>
            Generated by The Alchemist's Roadmap — An AI Strategy Quest · {new Date().toLocaleDateString()}
          </Text>
        </Page>
      )}
    </Document>
  );
}

interface RoadmapPDFButtonProps {
  roadmap: RoadmapResponse;
  wisdomScore: number;
}

export function RoadmapPDFButton({ roadmap, wisdomScore }: RoadmapPDFButtonProps) {
  return (
    <PDFDownloadLink
      document={<RoadmapDocument roadmap={roadmap} wisdomScore={wisdomScore} />}
      fileName="ai-strategy-roadmap.pdf"
    >
      {({ loading }) => (
        <button
          data-testid="button-download-pdf"
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 border border-primary/40 text-primary hover:bg-primary/10 text-sm font-serif tracking-wider uppercase rounded-sm transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {loading ? "Preparing PDF..." : "Export PDF"}
        </button>
      )}
    </PDFDownloadLink>
  );
}
