import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const exportATMDir = path.join(process.cwd(), "resources", "exports", "atm");
const exportSMSDir = path.join(process.cwd(), "resources", "exports", "sms");

const COMMON_COLUMNS = {
  // common details columns
  detail: {
    acccount: { header: "Account", key: "account", width: 25 },
    seq: {
      header: "Seq",
      key: "seq",
      width: 5,
      style: {
        font: { bold: true },
        alignment: { horizontal: "center" },
      },
    },
    fee: { header: "Fee", key: "fee", width: 10 },
    ccy: { header: "ccy", key: "ccy", width: 10 },
    ccy2: { header: "ccy2", key: "ccy2", width: 10 },
    branch: { header: "Branch", key: "branch", width: 10 },
    num: { header: "Num", key: "num", width: 10 },
    amount: {
      header: "Amount",
      key: "amount",
      width: 15,
      style: { numFmt: "#,##0.00", alignment: { horizontal: "right" } },
    },
    feeDesc: { header: "FeeDesc", key: "feeDesc", width: 20 },
    errorCode: { header: "ErrorCode", key: "errorCode", width: 10 },
    errorDesc: { header: "ErrorDesc", key: "errorDesc", width: 100 },
    ci: { header: "ci", key: "ci", width: 12 },
  },

  // common summary columns
  summary: {
    errorCode: {
      header: "ErrorCode",
      key: "errorCode",
      width: 10,
      style: {
        font: { bold: true },
        alignment: { horizontal: "left" },
      },
    },
    errorDesc: { header: "ErrorDesc", key: "errorDesc", width: 100 },
    totalRecords: {
      header: "Count",
      key: "count",
      width: 10,
      style: { alignment: { horizontal: "right" } },
    },
    totalAmount: {
      header: "Total Amount",
      key: "totalAmount",
      width: 30,
      style: { numFmt: "#,##0.00", alignment: { horizontal: "right" } },
    },
  },
};

const getColumDefinitions = (type, sheetType) => {
  const mapping = {
    atm: {
      detail: {
        ...COMMON_COLUMNS.detail,
      },
      summary: {
        ...COMMON_COLUMNS.summary,
      },
    },
    sms: {
      detail: {
        ...COMMON_COLUMNS.detail,
      },
      summary: {
        ...COMMON_COLUMNS.summary,
      },
    },
    upi:{
      detail: {
        ...COMMON_COLUMNS.detail,
      },
      summary: {
        ...COMMON_COLUMNS.summary,
      },
    },
    visa:{
      detail: {
        ...COMMON_COLUMNS.detail,
      },
      summary: {
        ...COMMON_COLUMNS.summary,
      },
    }
  };
  // console.log(mapping[type]?.[sheetType]);

  return mapping[type]?.[sheetType] || {};
};

const generateWorkSheet = (type, monthly, sheetType) => {
  if (sheetType === "detail") {
    return `${type}_fees_${monthly}_detail`;
  } else if (sheetType === "summary") {
    return `${type}_fees_${monthly}_error_summary`;
  }

  return `${type}_fees_${monthly}`;
};

const createWorkSheet = (workbook, name, columns) => {
  const sheet = workbook.addWorksheet(name);
  sheet.columns = columns;
  return sheet;
};

export const headers = (columns = {}) => {
  // console.log(columns);
  return Object.keys(columns).map((key) => {
    return {
      header: columns[key].header,
      key: columns[key].key,
      width: columns[key].width,
      ...(columns[key].style ? { style: columns[key].style } : {}),
    };
  });
};

const addDataToSheet = (sheet, data, sheetType, summaryData = {}) => {
  if (sheetType === "detail") {
    if (Array.isArray(data)) {
      sheet.addRows(data);
    } else if (data && typeof data === "object") {
      if (Array.isArray(data.detailData)) {
        sheet.addRows(data.detailData);
      } else {
        console.warn("Not valid detail data found to add to sheet");
      }
    }
  } else if (sheetType === "summary") {
    const summaryError = {};
    if (!summaryData.hasOwnProperty("DD") && Array.isArray(data)) {
      data.forEach((record) => {
        const errorCode = record.errorCode;
        if (errorCode) {
          if (!summaryError[errorCode]) {
            summaryError[errorCode] = {
              errorDesc: record.errorDesc,
              count: 0,
              totalAmount: 0,
              totalFee: 0,
            };
          }
          summaryError[errorCode].count += 1;
          summaryError[errorCode].totalAmount += Number(record.amount) || 0;
          summaryError[errorCode].totalFee += record.fee;
        }
      });

      // Create summary sheet with error details
      if (Object.keys(summaryError).length > 0) {
        summaryError.totalRecords = data.length;
        summaryError.totalAmount = data.reduce(
          (acc, record) => acc + (Number(record.amount) || 0),
          0
        );
      }

      const workingSummary =
        Object.keys(summaryError).length > 0 ? summaryError : summaryData;

      Object.keys(workingSummary).forEach((key) => {
        if (
          key !== "totalAmount" &&
          key !== "totalRecords" &&
          key !== "totalFee"
        ) {
          sheet.addRow({
            errorCode: key,
            errorDesc: workingSummary[key].errorDesc,
            count: workingSummary[key].count,
            totalAmount: workingSummary[key].totalAmount,
            ...(workingSummary[key].totalFee
              ? { totalFee: workingSummary[key].totalFee }
              : {}),
          });
        }
      });

      // generate summary

      const totalRow = {
        errorCode: "TOTAL",
        errorDesc: "",
        count: summaryData.totalRecords,
        totalAmount: summaryData.totalAmount,
      };

      sheet.addRow(totalRow);

      const lastRow = sheet.lastRow;
      if (lastRow) {
        lastRow.eachCell((cell) => {
          cell.font = { bold: true };
        });
      }
    }
  }
};

export const processToExcel = (type, callback) => {
  try {
    const workbook = new ExcelJS.Workbook();
    const { data, summaryData, monthly } = callback();

    // create detail sheet details
    const detailSheet = createWorkSheet(
      workbook,
      generateWorkSheet(type, monthly, "detail"),
      headers(getColumDefinitions(type, "detail"))
    );
    addDataToSheet(detailSheet, data, "detail");

    // create summary sheet details
    const summarySheet = createWorkSheet(
      workbook,
      generateWorkSheet(type, monthly, "summary"),
      headers(getColumDefinitions(type, "summary"))
    );
    addDataToSheet(summarySheet, data, "summary", summaryData);

    const exportDir = type === "atm" ? exportATMDir : exportSMSDir;
    const filePath = path.join(exportDir, `${type}_fees_${monthly}.xlsx`);
    const fileName = `${type}_fees_${monthly}.xlsx`;
    // Return workbook and metadata
    return {
      workbook,
      detailSheet,
      summarySheet,
      filePath,
      fileName,
      downloadUrl: `/download-${type}/${fileName}`,
      totalRecords: (summaryData || data).totalRecords,
      totalAmount: (summaryData || data).totalAmount,
      totalFee: (summaryData || data).totalFee,
      errorSummary: Object.keys(summaryData || data).reduce((acc, key) => {
        if (
          key !== "totalAmount" &&
          key !== "totalRecords" &&
          key !== "totalFee"
        ) {
          const source = summaryData || data;
          acc[key] = {
            errorDesc: source[key]?.errorDesc,
            count: source[key]?.count,
            totalAmount: source[key]?.totalAmount,
          };
          if (summaryData[key]?.totalFee !== undefined) {
            acc[key].totalFee = summaryData[key].totalFee;
          }
        }
        return acc;
      }, {}),
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const saveWorkbook = async (workbook, type, monthly) => {
  const exportDir = type === "atm" ? exportATMDir : exportSMSDir;
  const filePath = path.join(exportDir, `${type}_fees_${monthly}.xlsx`);
  try {
    await workbook.xlsx.writeFile(filePath);
    console.log(`📔 Workbook saved to ${filePath}`);
    return new Promise((resolve) => resolve(filePath));
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const generateHeadersOptions = (columns = {}) => {
  return Object.keys(columns).map((key) => {
    return {
      header: columns[key].header,
      key: columns[key].key,
      width: columns[key].width,
      ...(columns[key].style ? { style: columns[key].style } : {}),
    };
  });
};

export const createAndExport = async (
  type,
  inputData,
  monthly,
  customColumns = null
) => {
  try {
    // type = type.toUpperCase();
    const { data, summaryData } = inputData;

    const result = processToExcel(type, () => ({
      data: data.detailData,
      summaryData: summaryData,
      monthly,
    }));

    if (customColumns) {
      if (customColumns.detail && result.detailSheet) {
        result.detailSheet.columns = generateHeadersOptions(
          customColumns.detail
        );
      }
      if (customColumns.summary && result.summarySheet) {
        result.summarySheet.columns = generateHeadersOptions(
          customColumns.summary
        );
      }
    }

    const filePath = await saveWorkbook(result.workbook, type, monthly);
    return {
      filePath,
      fileName: result.fileName,
      downloadUrl: result.downloadUrl,
      totalRecords: result.totalRecords,
      totalAmount: result.totalAmount,
      totalFee: result.totalFee,
      errorSummary: result.errorSummary,
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
};
