export const parsedFees = (content) => {
  try {
    const lines = content.split("\n");

    const dataError = [];
    const errorsummary = {};
    let totalAmount = 0;
    let count = 0;
    let feeType;
    let feeDesc;

    lines.forEach((line) => {
      if (!line.trim()) return;
      const fields = line.split("`|`");

      if (fields.length >= 3 && fields[2].includes("ATM")) {
        feeType = "ATM".toLowerCase();
      }

      if (fields.length >= 3 && fields[2].includes("SMS")) {
        feeType = "SMS".toLowerCase();
      }

      if (fields.length >= 10 && fields[9].includes("DD")) {
        const account = fields[0];
        const seq = fields[1];
        const fee = fields[2];
        const ccy = fields[3];
        const ccy2 = fields[4];
        const branch = fields[5];
        const num = fields[6];
        const amount = parseFloat(fields[7]);
        feeDesc = fields[8];
        const errorCode = fields[9];
        const errorDesc = fields[10];
        const ci = fields[11];

        const objectData = {
          account: account,
          seq: seq,
          fee: fee,
          ccy: ccy,
          ccy2: ccy2,
          branch: branch,
          num: num,
          amount: amount,
          feeDesc: feeDesc,
          errorCode: errorCode,
          errorDesc: errorDesc,
          ci: ci,
        };

        dataError.push(objectData);

        if (!errorsummary[errorCode]) {
          errorsummary[errorCode] = {
            count: 1,
            amount: parseFloat(amount.toFixed(2)),
            desc: errorDesc,
          };
        }

        errorsummary[errorCode].count++;
        errorsummary[errorCode].amount += parseFloat(amount.toFixed(2));
        totalAmount += parseFloat(amount.toFixed(2));
        count++;
      }
    });

    return {
      feeType,
      feeDesc,
      dataError,
      errorsummary,
      totalAmount: totalAmount,
      count,
    };
  } catch (error) {
    console.error("Error parsing fees : ", error);
    throw error;
  }
};

// const mappingRecords = (records) => {
//   const newRecord = JSON.parse(JSON.stringify(records));
//   if (
//     newRecord.dataError &&
//     Array.isArray(newRecord.dataError) &&
//     newRecord.dataError.length > 0
//   ) {
//     newRecord.dataError = newRecord.dataError[0];
//   }
//   return newRecord;
// };
