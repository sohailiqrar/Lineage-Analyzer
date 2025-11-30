export interface LineageRow {
  targetColumn: string;
  sourceDatabase: string;
  sourceSchema: string;
  sourceTable: string;
  sourceTableAlias: string;
  sourceColumn: string;
  defaultValue: string;
  filterCriteria: string;
  joinCondition: string;
}

export interface AnalysisResult {
  lineage: LineageRow[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}