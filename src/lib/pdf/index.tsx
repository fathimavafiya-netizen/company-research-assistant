import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, renderToBuffer } from '@react-pdf/renderer';
import { CompanyInfo } from '@/types';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 9,
    lineHeight: 1.5,
    color: '#334155',
    backgroundColor: '#ffffff',
  },
  headerContainer: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#0f172a',
    paddingBottom: 12,
    marginBottom: 15,
  },
  reportTitle: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#1e3a8a',
  },
  reportSubtitle: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    backgroundColor: '#f8fafc',
    borderRadius: 4,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  metaItem: {
    width: '50%',
    marginBottom: 8,
  },
  metaLabel: {
    fontSize: 7,
    color: '#64748b',
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 1,
  },
  metaValue: {
    fontSize: 9,
    color: '#0f172a',
    fontFamily: 'Helvetica-Bold',
  },
  attributionText: {
    fontSize: 6.5,
    color: '#94a3b8',
    fontStyle: 'italic',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#1e3a8a',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 4,
    marginTop: 12,
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 9,
    color: '#334155',
    marginBottom: 6,
    textAlign: 'justify',
  },
  listContainer: {
    marginBottom: 10,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  listBullet: {
    width: 10,
    fontSize: 9,
    color: '#2563eb',
  },
  listContent: {
    flex: 1,
    fontSize: 9,
    color: '#334155',
  },
  competitorTable: {
    marginTop: 4,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  colName: {
    width: '25%',
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.5,
    color: '#0f172a',
  },
  colWebsite: {
    width: '30%',
    fontSize: 8,
    color: '#2563eb',
  },
  colReason: {
    width: '45%',
    fontSize: 8,
    color: '#475569',
  },
  colHeaderName: {
    width: '25%',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: '#475569',
    textTransform: 'uppercase',
  },
  colHeaderWebsite: {
    width: '30%',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: '#475569',
    textTransform: 'uppercase',
  },
  colHeaderReason: {
    width: '45%',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: '#475569',
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 25,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    color: '#94a3b8',
    fontSize: 7,
  },
  pageNumber: {
    color: '#94a3b8',
  },
});

interface PdfReportProps {
  data: CompanyInfo;
}

const PdfReport: React.FC<PdfReportProps> = ({ data }) => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <Text style={styles.reportTitle}>{data.name.value}</Text>
          <Text style={styles.reportSubtitle}>AI-Powered Business Intelligence Audit Report</Text>
        </View>

        {/* Company Metadata Info */}
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Official Website</Text>
            <Text style={styles.metaValue}>{data.website.value || 'N/A'}</Text>
            <Text style={styles.attributionText}>Source: {data.website.source}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Industry</Text>
            <Text style={styles.metaValue}>{data.industry.value || 'General Business'}</Text>
            <Text style={styles.attributionText}>Source: {data.industry.source}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Headquarters</Text>
            <Text style={styles.metaValue}>{data.headquarters.value || 'Not Found'}</Text>
            <Text style={styles.attributionText}>Source: {data.headquarters.source}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Founded / Size</Text>
            <Text style={styles.metaValue}>
              {data.founded.value !== 'Not Found' ? `Est. ${data.founded.value}` : 'N/A'} • {data.employees.value !== 'Not Found' ? `${data.employees.value} Emps` : 'N/A'}
            </Text>
            <Text style={styles.attributionText}>Source: {data.founded.source}</Text>
          </View>
          <View style={[styles.metaItem, { width: '100%', marginTop: 4 }]}>
            <Text style={styles.metaLabel}>Address / Contact</Text>
            <Text style={styles.metaValue}>
              {data.address.value || 'N/A'} {data.phone.value ? `(Tel: ${data.phone.value})` : ''}
            </Text>
            <Text style={styles.attributionText}>Source: {data.address.source} / {data.phone.source}</Text>
          </View>
        </View>

        {/* Company Summary */}
        <View>
          <Text style={styles.sectionTitle}>Company Overview</Text>
          <Text style={styles.summaryText}>
            {data.summary.value.replace(/[*#`_\-]/g, '') /* Strip simple markdown styling */}
          </Text>
          <Text style={styles.attributionText}>Source: {data.summary.source}</Text>
        </View>

        {/* Products / Services */}
        {data.products.value && data.products.value.length > 0 && (
          <View style={styles.listContainer}>
            <Text style={styles.sectionTitle}>Key Products & Services</Text>
            {data.products.value.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listBullet}>•</Text>
                <Text style={styles.listContent}>{item}</Text>
              </View>
            ))}
            <Text style={styles.attributionText}>Source: {data.products.source}</Text>
          </View>
        )}

        {/* AI-Generated Pain Points */}
        {data.pain_points.value && data.pain_points.value.length > 0 && (
          <View style={styles.listContainer}>
            <Text style={styles.sectionTitle}>Strategic Pain Points & Market Risks</Text>
            {data.pain_points.value.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listBullet}>•</Text>
                <Text style={styles.listContent}>{item}</Text>
              </View>
            ))}
            <Text style={styles.attributionText}>Source: {data.pain_points.source}</Text>
          </View>
        )}

        {/* Competitor Analysis */}
        {data.competitors.value && data.competitors.value.length > 0 && (
          <View style={{ break: 'before' } as any}>
            <Text style={styles.sectionTitle}>Key Industry Competitors</Text>
            <View style={styles.competitorTable}>
              <View style={styles.tableHeader}>
                <Text style={styles.colHeaderName}>Competitor</Text>
                <Text style={styles.colHeaderWebsite}>Website</Text>
                <Text style={styles.colHeaderReason}>Competitor Context & Reason</Text>
              </View>
              {data.competitors.value.map((competitor, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={styles.colName}>{competitor.name} ({competitor.industry || 'General'})</Text>
                  <Text style={styles.colWebsite}>{competitor.website}</Text>
                  <Text style={styles.colReason}>{competitor.reason}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.attributionText}>Source: {data.competitors.source}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>Relu Consultancy Business Research Engine • Generated on {currentDate}</Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
};

/**
 * Server-side PDF Compiler
 */
export async function generatePdfBuffer(data: CompanyInfo): Promise<Buffer> {
  const doc = React.createElement(PdfReport, { data });
  return await renderToBuffer(doc as any);
}
