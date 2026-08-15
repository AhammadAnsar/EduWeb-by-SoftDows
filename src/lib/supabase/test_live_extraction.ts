/**
 * SoftDows EduWeb - Live Firebase Extraction Verification Runner
 * 
 * Executes read-only extraction against the live Firestore database,
 * validates data quality, tenant integrity, foreign keys, and records statistics.
 */

import { runLiveFirebaseExtractionAndDryRun } from './liveFirebaseExtractor';

export async function executeLiveExtractionAudit(): Promise<void> {
  console.log('[AUDIT] Initiating Phase 3B Live Firebase Read-Only Extraction...');
  const result = await runLiveFirebaseExtractionAndDryRun();

  console.log('----------------------------------------------------');
  console.log('[AUDIT RESULT] Extraction Summary:');
  console.log(`Database ID: ${result.extractionSummary.databaseId}`);
  console.log(`Project ID: ${result.extractionSummary.projectId}`);
  console.log(`Total Documents Read: ${result.extractionSummary.totalDocumentsRead}`);
  console.log(`Total Read Failures: ${result.extractionSummary.totalReadFailures}`);
  console.log('Collection Metrics:', JSON.stringify(result.extractionSummary.collectionMetrics, null, 2));

  console.log('----------------------------------------------------');
  console.log('[AUDIT RESULT] ETL Pipeline Report:');
  console.log(`Total Processed: ${result.etlReport.totalProcessed}`);
  console.log(`Valid Inserted: ${result.etlReport.insertedRecords}`);
  console.log(`Invalid Records: ${result.etlReport.invalidRecords}`);
  console.log(`Orphan Records: ${result.etlReport.orphanedRecords}`);
  console.log(`Duplicate Records: ${result.etlReport.duplicateRecords}`);
  console.log(`Enum Conversions: ${result.etlReport.enumConversionFailuresCount}`);
  console.log(`Foreign Key Failures: ${result.etlReport.foreignKeyFailuresCount}`);
  console.log(`Manual Review Needed: ${result.etlReport.manualReviewRequiredCount}`);

  console.log('----------------------------------------------------');
  console.log('[AUDIT RESULT] Auth Inventory:');
  console.log(`Auth Audit Status: ${result.authInventory.status}`);
  console.log(`Total Users: ${result.authInventory.totalUsersFound}`);
  console.log(`Roles Breakdown:`, result.authInventory.rolesBreakdown);
  console.log(`Super Admins: ${result.authInventory.superAdminsCount}`);
  console.log(`Suspended Users: ${result.authInventory.suspendedCount}`);

  console.log('----------------------------------------------------');
  console.log('[AUDIT RESULT] Binary Asset Inventory:');
  console.log(`Discovered Assets: ${result.assetInventory.length}`);
  result.assetInventory.forEach((a, i) => {
    console.log(`Asset #${i + 1}: [${a.category}] ${a.destinationPath} (${a.mimeType})`);
  });

  console.log('----------------------------------------------------');
  console.log('[AUDIT RESULT] Safety Proof:');
  console.log(`Firebase Writes: ${result.safetyProof.firebaseWrites}`);
  console.log(`Supabase Writes: ${result.safetyProof.supabaseWrites}`);
  console.log(`Active Provider: ${result.safetyProof.activeProvider}`);
  console.log('----------------------------------------------------');
}
