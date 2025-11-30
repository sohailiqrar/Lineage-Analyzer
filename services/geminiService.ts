import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are an expert Data Engineer specializing in Snowflake SQL analysis. 
Your task is to analyze SQL scripts that perform a "Kill and Fill" or "Load" operation.

The scripts often run in environments like Kubernetes (GKE) and contain variables in various formats:
- Snowflake Scripting variables: \`$v_variable_name\`
- GKE/Bash injection variables: \`\${variable_name}\` or \`\$(variable_name}\`
- Set statements: \`SET var = val;\`

**Goal**: Extract column-level lineage for the **FINAL MAIN TARGET TABLE** (the last INSERT operation).

**Tracing Logic**:
1. Identify the Final Target Table.
2. Trace data flow backwards: Final Table <- History Table <- Temporary Table <- Source Tables.
3. You must resolve the lineage all the way back to the initial Source Tables used to populate the Temporary Table.

**Output Requirements (JSON)**:
For each column in the final table, generate the lineage.
**CRITICAL RULE FOR MULTIPLE SOURCES**: 
If a single target column is derived from **multiple** source columns (e.g., \`COALESCE(T1.A, T2.B)\`, \`T1.A || T2.B\`, or \`CASE WHEN... THEN T1.A ELSE T2.B\`), you must generate **MULTIPLE SEPARATE OBJECTS** (rows) for that single target column.
- Create one distinct row for EACH source column.
- Do NOT merge them into a single row.

**Properties per object**:
1. **targetColumn**: Name in the final table.
2. **sourceDatabase**: Database of the origin source table. If unknown or from a variable, return "N/A" or "System".
3. **sourceSchema**: Schema of the origin source table.
4. **sourceTable**: Name of the origin source table. 
   - If the value comes from a variable (e.g., \`$v_current_dtm\`, \`\${edl_run_id}\`), set this to "**VARIABLE**".
   - If it's a hardcoded literal, set this to "**LITERAL**".
5. **sourceTableAlias**: The alias used in the query for the source table.
6. **sourceColumn**: The column name in the source table. If it's a variable, put the variable name here (e.g., \`$v_EDL_RUN_ID\`).
7. **defaultValue**: If the column is derived from a variable, transformation, or hardcoded value, describe it here.
8. **filterCriteria**: List ONLY the WHERE clause conditions that **specifically reference this particular source column** (or its table alias).
   - **STRICT RULE**: Do not list filters applied to other columns in the same table.
   - **Example**: If query has \`WHERE dln.DLNTN_STTS_CD = 'A' AND dln.RCRD_STTS_CD = 'ACT'\`:
     - Row for \`DLNTN_STTS_CD\`: return \`dln.DLNTN_STTS_CD = 'A'\`.
     - Row for \`RCRD_STTS_CD\`: return \`dln.RCRD_STTS_CD = 'ACT'\`.
     - Row for \`HC_ID\`: return empty string (as it is not mentioned in WHERE).
9. **joinCondition**: List the **COMPLETE** set of JOIN ON conditions used to join the source table (or its alias) to other tables in the query.
   - **CRITICAL**: If two tables (e.g., \`dln\` and \`eng\`) are joined, you must include ALL conditions in the ON clause for EVERY column coming from either table.
   - **Example**: If \`dln\` joins \`eng\` on \`A=B AND C=D\`, then the row for \`dln.A\` AND the row for \`eng.B\` must BOTH list \`A=B AND C=D\`.

**Special Handling**:
- **Variables**: Recognize that \`$var\` or \`\${var}\` are placeholders. Do not treat them as syntax errors.
- **Auditing Columns**: Columns like \`EDL_LOAD_DTM\` often come from variables. Mark sourceTable as "VARIABLE" and sourceColumn as the variable name.
`;

export const analyzeSqlLineage = async (sqlCode: string): Promise<AnalysisResult> => {
  try {
    const prompt = `
      Analyze the following Snowflake SQL code and produce a detailed lineage table JSON.
      
      SQL CODE:
      \`\`\`sql
      ${sqlCode}
      \`\`\`
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            lineage: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  targetColumn: { type: Type.STRING, description: "The column name in the final target table" },
                  sourceDatabase: { type: Type.STRING, description: "The database of the source table" },
                  sourceSchema: { type: Type.STRING, description: "The schema of the source table" },
                  sourceTable: { type: Type.STRING, description: "The name of the source table, or 'VARIABLE'/'LITERAL'" },
                  sourceTableAlias: { type: Type.STRING, description: "The alias of the source table in the query" },
                  sourceColumn: { type: Type.STRING, description: "The original column name or variable name" },
                  defaultValue: { type: Type.STRING, description: "Any default value, variable, or transformation logic" },
                  filterCriteria: { type: Type.STRING, description: "ONLY filters specific to this column (e.g. 'col = 1'). Empty if none." },
                  joinCondition: { type: Type.STRING, description: "Applicable JOIN ON conditions" },
                },
                required: ["targetColumn", "sourceTable", "sourceColumn"],
              },
            },
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }
    
    throw new Error("No response from Gemini");
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error;
  }
};
