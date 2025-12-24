import { useState } from "react";
import './UnifiedVoucherForm.css';

type VoucherType = "CASH_BANK" | "INVESTMENT" | "BORROWING";

// Cash/Bank subtypes
type CashBankSubtype = "CASH_TO_BANK" | "BANK_TO_CASH" | "BANK_TO_BANK";

// Investment subtypes
type InvestmentSubtype = "INVESTMENT_PURCHASE" | "INVESTMENT_REDEMPTION";

// Borrowing subtypes
type BorrowingSubtype = "LOAN_RECEIVED" | "LOAN_EMI_PAYMENT";

// Common types
type InterestType = "FIXED" | "FLOATING";
type PayoutFrequency = "MONTHLY" | "QUARTERLY" | "HALF_YEARLY" | "YEARLY" | "ON_MATURITY";
type CreditMode = "BANK" | "REINVEST";

type Account = {
  id: number;
  name: string;
  type: "CASH" | "BANK";
  balance: number;
};

type InvestmentAccount = {
  id: number;
  name: string;
  balance: number;
};

type LoanAccount = {
  id: number;
  name: string;
  outstanding: number;
};

// Single cash account
const cashAccount: Account = { id: 1, name: "Cash", type: "CASH", balance: 50000 };

const bankAccounts: Account[] = [
  { id: 2, name: "HDFC Bank", type: "BANK", balance: 600000 },
  { id: 3, name: "SBI Bank", type: "BANK", balance: 400000 }
];

const investmentAccounts: InvestmentAccount[] = [
  { id: 201, name: "SBI FD - 2025", balance: 500000 },
  { id: 202, name: "Liquid Mutual Fund", balance: 200000 }
];

const loanAccounts: LoanAccount[] = [
  { id: 101, name: "HDFC Term Loan", outstanding: 200000 },
  { id: 102, name: "HDFC Building Loan", outstanding: 3500000 }
];

export default function UnifiedVoucherForm() {
  // Common fields
  const [voucherType, setVoucherType] = useState<VoucherType>("CASH_BANK");
  const [voucherNumber, setVoucherNumber] = useState("V-001");
  const [voucherDate, setVoucherDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  
  const [narration, setNarration] = useState("");
  const [remarks, setRemarks] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  // Cash/Bank fields
  const [cashBankSubtype, setCashBankSubtype] = useState<CashBankSubtype>("CASH_TO_BANK");
  const [fromBankAccount, setFromBankAccount] = useState<number | null>(null);
  const [toBankAccount, setToBankAccount] = useState<number | null>(null);
  const [transferAmount, setTransferAmount] = useState<number>(0);

  // Investment fields
  const [investmentSubtype, setInvestmentSubtype] = useState<InvestmentSubtype>("INVESTMENT_PURCHASE");
  const [investmentType, setInvestmentType] = useState("");
  const [investmentName, setInvestmentName] = useState("");
  const [investmentAmount, setInvestmentAmount] = useState<number>(0);
  const [paidFromBankId, setPaidFromBankId] = useState<number | null>(null);
  const [investmentAccountId, setInvestmentAccountId] = useState<number | null>(null);
  const [redemptionAmount, setRedemptionAmount] = useState<number>(0);
  const [receivedInBankId, setReceivedInBankId] = useState<number | null>(null);
  
  // Investment interest fields
  const [investmentEarnsInterest, setInvestmentEarnsInterest] = useState<boolean>(true);
  const [investmentInterestType, setInvestmentInterestType] = useState<InterestType | "">("");
  const [investmentInterestRate, setInvestmentInterestRate] = useState<number | "">("");
  const [payoutFrequency, setPayoutFrequency] = useState<PayoutFrequency | "">("");
  const [interestStartDate, setInterestStartDate] = useState<string>(voucherDate);
  const [creditMode, setCreditMode] = useState<CreditMode | "">("");

  // Borrowing fields
  const [borrowingSubtype, setBorrowingSubtype] = useState<BorrowingSubtype>("LOAN_RECEIVED");
  const [loanName, setLoanName] = useState("");
  const [lenderName, setLenderName] = useState("");
  const [loanAmount, setLoanAmount] = useState<number>(0);
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [loanBankId, setLoanBankId] = useState<number | null>(null);
  
  // Loan interest fields
  const [loanInterestApplicable, setLoanInterestApplicable] = useState<boolean>(true);
  const [loanInterestType, setLoanInterestType] = useState<InterestType>("FIXED");
  const [loanInterestRate, setLoanInterestRate] = useState<number | "">("");
  
  // EMI fields
  const [loanAccountId, setLoanAccountId] = useState<number | null>(null);
  const [principalAmount, setPrincipalAmount] = useState<number>(0);
  const [interestAmount, setInterestAmount] = useState<number>(0);

  const handleVoucherTypeChange = (type: VoucherType) => {
    setVoucherType(type);
    // Reset subtype based on voucher type
    if (type === "CASH_BANK") {
      setCashBankSubtype("CASH_TO_BANK");
      setVoucherNumber("CBV-001");
    } else if (type === "INVESTMENT") {
      setInvestmentSubtype("INVESTMENT_PURCHASE");
      setVoucherNumber("INV-001");
    } else if (type === "BORROWING") {
      setBorrowingSubtype("LOAN_RECEIVED");
      setVoucherNumber("LN-001");
    }
  };

  const handleVoucherDateChange = (date: string) => {
    setVoucherDate(date);
    setInterestStartDate(date);
  };

  const validate = () => {
    if (!voucherNumber.trim()) return "Voucher number is required";
    if (!voucherDate) return "Voucher date is required";
    if (!narration.trim()) return "Narration is required";

    // Cash/Bank validation
    if (voucherType === "CASH_BANK") {
      if (cashBankSubtype === "CASH_TO_BANK") {
        if (!toBankAccount) return "Select bank account";
      } else if (cashBankSubtype === "BANK_TO_CASH") {
        if (!fromBankAccount) return "Select bank account";
      } else {
        if (!fromBankAccount || !toBankAccount) return "Select both bank accounts";
        if (fromBankAccount === toBankAccount) return "From and To bank accounts must differ";
      }
      if (transferAmount <= 0) return "Amount must be greater than zero";
    }

    // Investment validation
    if (voucherType === "INVESTMENT") {
      if (investmentSubtype === "INVESTMENT_PURCHASE") {
        if (!investmentType) return "Investment type is required";
        if (!investmentName) return "Investment name is required";
        if (investmentAmount <= 0) return "Investment amount must be greater than zero";
        if (!paidFromBankId) return "Select bank account";
        if (investmentEarnsInterest) {
          if (!investmentInterestType) return "Interest type is required";
          if (!investmentInterestRate || investmentInterestRate <= 0) return "Interest rate is required";
          if (!payoutFrequency) return "Payout frequency is required";
          if (!interestStartDate) return "Interest start date is required";
          if (!creditMode) return "Interest credit mode is required";
        }
      } else {
        if (!investmentAccountId) return "Select investment account";
        if (redemptionAmount <= 0) return "Redemption amount must be greater than zero";
        if (!receivedInBankId) return "Select bank account";
      }
    }

    // Borrowing validation
    if (voucherType === "BORROWING") {
      if (borrowingSubtype === "LOAN_RECEIVED") {
        if (!loanName.trim()) return "Loan name is required";
        if (!lenderName) return "Lender name is required";
        if (loanAmount <= 0) return "Loan amount must be greater than zero";
        if (receivedAmount <= 0) return "Received amount must be greater than zero";
        if (receivedAmount > loanAmount) return "Received amount cannot exceed loan amount";
        if (!loanBankId) return "Select bank account";
        if (loanInterestApplicable) {
          if (!loanInterestRate || loanInterestRate <= 0) return "Interest rate is required";
        }
      } else {
        if (!loanAccountId) return "Select loan account";
        if (!loanBankId) return "Select bank account";
        if (principalAmount < 0 || interestAmount < 0) return "Amounts cannot be negative";
        if (principalAmount + interestAmount <= 0) return "Enter principal or interest amount";
      }
    }

    return null;
  };

  const handleSubmit = () => {
    const error = validate();
    if (error) {
      alert(error);
      return;
    }

    let payload: any = {
      voucherNumber,
      voucherType,
      voucherDate,
      narration,
      remarks,
      attachmentName: attachment?.name || null
    };

    if (voucherType === "CASH_BANK") {
      payload = {
        ...payload,
        voucherSubtype: cashBankSubtype,
        fromAccountId: cashBankSubtype === "CASH_TO_BANK" ? cashAccount.id : fromBankAccount,
        toAccountId: cashBankSubtype === "BANK_TO_CASH" ? cashAccount.id : toBankAccount,
        amount: transferAmount
      };
    } else if (voucherType === "INVESTMENT") {
      if (investmentSubtype === "INVESTMENT_PURCHASE") {
        payload = {
          ...payload,
          voucherSubtype: investmentSubtype,
          investmentType,
          investmentName,
          amount: investmentAmount,
          bankAccountId: paidFromBankId,
          interestDetails: investmentEarnsInterest ? {
            earnsInterest: true,
            interestType: investmentInterestType,
            interestRate: investmentInterestRate,
            payoutFrequency,
            interestStartDate,
            creditMode
          } : { earnsInterest: false }
        };
      } else {
        payload = {
          ...payload,
          voucherSubtype: investmentSubtype,
          investmentAccountId,
          amount: redemptionAmount,
          bankAccountId: receivedInBankId
        };
      }
    } else if (voucherType === "BORROWING") {
      if (borrowingSubtype === "LOAN_RECEIVED") {
        payload = {
          ...payload,
          voucherSubtype: borrowingSubtype,
          loanName,
          lenderName,
          loanAmount,
          receivedAmount,
          bankAccountId: loanBankId,
          interestDetails: loanInterestApplicable ? {
            interestApplicable: true,
            interestType: loanInterestType,
            interestRate: loanInterestRate
          } : { interestApplicable: false }
        };
      } else {
        payload = {
          ...payload,
          voucherSubtype: borrowingSubtype,
          loanAccountId,
          bankAccountId: loanBankId,
          principalAmount,
          interestAmount
        };
      }
    }

    console.log("POST /accounting/post-voucher", payload);
    alert("Voucher posted successfully");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachment(e.target.files[0]);
    }
  };

  const getTransactionColor = () => {
    if (voucherType === "CASH_BANK") {
      if (cashBankSubtype === "CASH_TO_BANK") return "#10b981";
      if (cashBankSubtype === "BANK_TO_CASH") return "#f59e0b";
      return "#3b82f6";
    } else if (voucherType === "INVESTMENT") {
      return investmentSubtype === "INVESTMENT_PURCHASE" ? "#8b5cf6" : "#06b6d4";
    } else {
      return borrowingSubtype === "LOAN_RECEIVED" ? "#10b981" : "#f59e0b";
    }
  };

  return (
    <div className="main"
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#f1f5f9",
        padding: "20px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      <div className="form-card">
        <h3
          style={{
            margin: "0 0 24px 0",
            fontSize: "24px",
            fontWeight: "600",
            color: "#1e293b"
          }}
        >
          Voucher Entry
        </h3>

        {/* Voucher Info Row */}
        <div className="grid-3">
          {/* Voucher Number */}
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
                fontWeight: "500",
                color: "#475569"
              }}
            >
              Voucher No.
            </label>
            <input
              type="text"
              value={voucherNumber}
              onChange={(e) => setVoucherNumber(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "14px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>

          {/* Voucher Type */}
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
                fontWeight: "500",
                color: "#475569"
              }}
            >
              Voucher Type
            </label>
            <select
              value={voucherType}
              onChange={(e) => handleVoucherTypeChange(e.target.value as VoucherType)}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "14px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                cursor: "pointer",
                outline: "none"
              }}
            >
              <option value="CASH_BANK">Cash/Bank</option>
              <option value="INVESTMENT">Investment</option>
              <option value="BORROWING">Borrowings</option>
            </select>
          </div>

          {/* Date */}
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
                fontWeight: "500",
                color: "#475569"
              }}
            >
              Date
            </label>
            <input
              type="date"
              value={voucherDate}
              onChange={(e) => handleVoucherDateChange(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "14px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>
        </div>

        {/* Transaction Type */}
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#475569"
            }}
          >
            Transaction Type
          </label>
          {voucherType === "CASH_BANK" && (
            <select
              value={cashBankSubtype}
              onChange={(e) => {
                setCashBankSubtype(e.target.value as CashBankSubtype);
                setFromBankAccount(null);
                setToBankAccount(null);
              }}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "14px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                cursor: "pointer",
                outline: "none"
              }}
            >
              <option value="CASH_TO_BANK">Cash Deposit to Bank</option>
              <option value="BANK_TO_CASH">Cash Withdrawal from Bank</option>
              <option value="BANK_TO_BANK">Bank to Bank Transfer</option>
            </select>
          )}
          {voucherType === "INVESTMENT" && (
            <select
              value={investmentSubtype}
              onChange={(e) => setInvestmentSubtype(e.target.value as InvestmentSubtype)}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "14px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                cursor: "pointer",
                outline: "none"
              }}
            >
              <option value="INVESTMENT_PURCHASE">Investment Purchase</option>
              <option value="INVESTMENT_REDEMPTION">Investment Redemption</option>
            </select>
          )}
          {voucherType === "BORROWING" && (
            <select
              value={borrowingSubtype}
              onChange={(e) => setBorrowingSubtype(e.target.value as BorrowingSubtype)}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "14px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                cursor: "pointer",
                outline: "none"
              }}
            >
              <option value="LOAN_RECEIVED">Loan Received</option>
              <option value="LOAN_EMI_PAYMENT">Loan EMI Payment</option>
            </select>
          )}
        </div>

        

        {/* CASH/BANK FIELDS */}
        {voucherType === "CASH_BANK" && (
          <>
            {cashBankSubtype === "CASH_TO_BANK" && (
              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#475569"
                  }}
                >
                  To Bank Account
                </label>
                <select
                  value={toBankAccount ?? ""}
                  onChange={(e) => setToBankAccount(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    fontSize: "14px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    backgroundColor: "#f8fafc",
                    color: "#1e293b",
                    cursor: "pointer",
                    outline: "none"
                  }}
                >
                  <option value="">Select Bank</option>
                  {bankAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {cashBankSubtype === "BANK_TO_CASH" && (
              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#475569"
                  }}
                >
                  From Bank Account
                </label>
                <select
                  value={fromBankAccount ?? ""}
                  onChange={(e) => setFromBankAccount(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    fontSize: "14px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    backgroundColor: "#f8fafc",
                    color: "#1e293b",
                    cursor: "pointer",
                    outline: "none"
                  }}
                >
                  <option value="">Select Bank</option>
                  {bankAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {cashBankSubtype === "BANK_TO_BANK" && (
              <>
                <div style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#475569"
                    }}
                  >
                    From Bank Account
                  </label>
                  <select
                    value={fromBankAccount ?? ""}
                    onChange={(e) => setFromBankAccount(Number(e.target.value))}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      fontSize: "14px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      backgroundColor: "#f8fafc",
                      color: "#1e293b",
                      cursor: "pointer",
                      outline: "none"
                    }}
                  >
                    <option value="">Select Bank</option>
                    {bankAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#475569"
                    }}
                  >
                    To Bank Account
                  </label>
                  <select
                    value={toBankAccount ?? ""}
                    onChange={(e) => setToBankAccount(Number(e.target.value))}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      fontSize: "14px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      backgroundColor: "#f8fafc",
                      color: "#1e293b",
                      cursor: "pointer",
                      outline: "none"
                    }}
                  >
                    <option value="">Select Bank</option>
                    {bankAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Amount
              </label>
              <input
                type="number"
                value={transferAmount}
                onChange={(e) => setTransferAmount(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>
          </>
        )}

        {/* INVESTMENT FIELDS */}
        {voucherType === "INVESTMENT" && investmentSubtype === "INVESTMENT_PURCHASE" && (
          <>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Investment Type <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <select
                value={investmentType}
                onChange={(e) => setInvestmentType(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Investment Type</option>
                <option value="FD">Fixed Deposit</option>
                <option value="MF">Mutual Fund</option>
                <option value="BOND">Bond</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Investment Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="text"
                value={investmentName}
                onChange={(e) => setInvestmentName(e.target.value)}
                placeholder="e.g., HDFC FD, ICICI Pru Fund"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Investment Amount
              </label>
              <input
                type="number"
                value={investmentAmount}
                onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Paid From (Bank)
              </label>
              <select
                value={paidFromBankId ?? ""}
                onChange={(e) => setPaidFromBankId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Bank</option>
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Investment Interest Details */}
            <div
              style={{
                marginBottom: "24px",
                padding: "20px",
                backgroundColor: "#fefce8",
                border: "1px solid #fde047",
                borderRadius: "8px"
              }}
            >
              <h4
                style={{
                  margin: "0 0 16px 0",
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#854d0e"
                }}
              >
                Interest Details
              </h4>

              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#475569"
                  }}
                >
                  Does this investment earn interest?
                </label>
                <div style={{ display: "flex", gap: "20px" }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      cursor: "pointer",
                      fontSize: "14px",
                      color: "#1e293b"
                    }}
                  >
                    <input
                      type="radio"
                      checked={investmentEarnsInterest === true}
                      onChange={() => setInvestmentEarnsInterest(true)}
                      style={{ marginRight: "6px", cursor: "pointer" }}
                    />
                    Yes
                  </label>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      cursor: "pointer",
                      fontSize: "14px",
                      color: "#1e293b"
                    }}
                  >
                    <input
                      type="radio"
                      checked={investmentEarnsInterest === false}
                      onChange={() => setInvestmentEarnsInterest(false)}
                      style={{ marginRight: "6px", cursor: "pointer" }}
                    />
                    No
                  </label>
                </div>
              </div>

              {investmentEarnsInterest && (
                <>
                  <div style={{ marginBottom: "16px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Type <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <select
                      value={investmentInterestType}
                      onChange={(e) => setInvestmentInterestType(e.target.value as InterestType)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        cursor: "pointer",
                        outline: "none"
                      }}
                    >
                      <option value="">Select</option>
                      <option value="FIXED">Fixed</option>
                      <option value="FLOATING">Floating</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: "16px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Rate (%) <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="number"
                      value={investmentInterestRate}
                      onChange={(e) => setInvestmentInterestRate(Number(e.target.value))}
                      min={0}
                      step="0.01"
                      placeholder="e.g., 7.5"
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        outline: "none",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: "16px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Payout Frequency <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <select
                      value={payoutFrequency}
                      onChange={(e) => setPayoutFrequency(e.target.value as PayoutFrequency)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        cursor: "pointer",
                        outline: "none"
                      }}
                    >
                      <option value="">Select</option>
                      <option value="MONTHLY">Monthly</option>
                      <option value="QUARTERLY">Quarterly</option>
                      <option value="HALF_YEARLY">Half-Yearly</option>
                      <option value="YEARLY">Yearly</option>
                      <option value="ON_MATURITY">On Maturity</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: "16px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Start Date <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="date"
                      value={interestStartDate}
                      onChange={(e) => setInterestStartDate(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        outline: "none",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Credit Mode <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          cursor: "pointer",
                          fontSize: "14px",
                          color: "#1e293b"
                        }}
                      >
                        <input
                          type="radio"
                          checked={creditMode === "BANK"}
                          onChange={() => setCreditMode("BANK")}
                          style={{ marginRight: "8px", cursor: "pointer" }}
                        />
                        Credited to Bank Account
                      </label>
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          cursor: "pointer",
                          fontSize: "14px",
                          color: "#1e293b"
                        }}
                      >
                        <input
                          type="radio"
                          checked={creditMode === "REINVEST"}
                          onChange={() => setCreditMode("REINVEST")}
                          style={{ marginRight: "8px", cursor: "pointer" }}
                        />
                        Added to Investment (Reinvested)
                      </label>
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {voucherType === "INVESTMENT" && investmentSubtype === "INVESTMENT_REDEMPTION" && (
          <>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Investment Account
              </label>
              <select
                value={investmentAccountId ?? ""}
                onChange={(e) => setInvestmentAccountId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Investment</option>
                {investmentAccounts.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Redemption Amount
              </label>
              <input
                type="number"
                value={redemptionAmount}
                onChange={(e) => setRedemptionAmount(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Received In (Bank)
              </label>
              <select
                value={receivedInBankId ?? ""}
                onChange={(e) => setReceivedInBankId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Bank</option>
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* BORROWING FIELDS */}
        {voucherType === "BORROWING" && borrowingSubtype === "LOAN_RECEIVED" && (
          <>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Loan Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="text"
                value={loanName}
                onChange={(e) => setLoanName(e.target.value)}
                placeholder="Enter loan name/identifier"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Lender Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="text"
                value={lenderName}
                onChange={(e) => setLenderName(e.target.value)}
                placeholder="Enter lender name"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div className="grid-2">
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#475569"
                  }}
                >
                  Loan Amount
                </label>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    fontSize: "14px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    backgroundColor: "#f8fafc",
                    color: "#1e293b",
                    outline: "none",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#475569"
                  }}
                >
                  Amount Received
                </label>
                <input
                  type="number"
                  value={receivedAmount}
                  onChange={(e) => setReceivedAmount(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    fontSize: "14px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    backgroundColor: "#f8fafc",
                    color: "#1e293b",
                    outline: "none",
                    boxSizing: "border-box"
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Received In (Bank)
              </label>
              <select
                value={loanBankId ?? ""}
                onChange={(e) => setLoanBankId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Bank</option>
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Loan Interest Details */}
            <div
              style={{
                marginBottom: "24px",
                padding: "20px",
                backgroundColor: "#fef3c7",
                border: "1px solid #fbbf24",
                borderRadius: "8px"
              }}
            >
              <h4
                style={{
                  margin: "0 0 16px 0",
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#92400e"
                }}
              >
                Interest Details
              </h4>

              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#475569"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={loanInterestApplicable}
                    onChange={() => setLoanInterestApplicable(!loanInterestApplicable)}
                    style={{
                      marginRight: "8px",
                      cursor: "pointer",
                      width: "16px",
                      height: "16px"
                    }}
                  />
                  Interest Applicable
                </label>
              </div>

              {loanInterestApplicable && (
                <>
                  <div style={{ marginBottom: "16px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Type <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <select
                      value={loanInterestType}
                      onChange={(e) => setLoanInterestType(e.target.value as InterestType)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        cursor: "pointer",
                        outline: "none"
                      }}
                    >
                      <option value="FIXED">Fixed</option>
                      <option value="FLOATING">Floating</option>
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#475569"
                      }}
                    >
                      Interest Rate (%) <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="number"
                      value={loanInterestRate}
                      onChange={(e) => setLoanInterestRate(Number(e.target.value))}
                      min={0}
                      step="0.01"
                      placeholder="e.g., 8.5"
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        outline: "none",
                        boxSizing: "border-box"
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {voucherType === "BORROWING" && borrowingSubtype === "LOAN_EMI_PAYMENT" && (
          <>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Loan Account
              </label>
              <select
                value={loanAccountId ?? ""}
                onChange={(e) => setLoanAccountId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Loan</option>
                {loanAccounts.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#475569"
                }}
              >
                Paid From (Bank)
              </label>
              <select
                value={loanBankId ?? ""}
                onChange={(e) => setLoanBankId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="">Select Bank</option>
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                marginBottom: "20px",
                padding: "20px",
                backgroundColor: "#fef3c7",
                border: "1px solid #fbbf24",
                borderRadius: "8px"
              }}
            >
              <h4
                style={{
                  margin: "0 0 16px 0",
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#92400e"
                }}
              >
                EMI Breakdown
              </h4>

              <div className="grid-2">
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#475569"
                    }}
                  >
                    Principal Amount
                  </label>
                  <input
                    type="number"
                    value={principalAmount}
                    onChange={(e) => setPrincipalAmount(Number(e.target.value))}
                    min={0}
                    placeholder="0"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      fontSize: "14px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      backgroundColor: "#ffffff",
                      color: "#1e293b",
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#475569"
                    }}
                  >
                    Interest Amount
                  </label>
                  <input
                    type="number"
                    value={interestAmount}
                    onChange={(e) => setInterestAmount(Number(e.target.value))}
                    min={0}
                    placeholder="0"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      fontSize: "14px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      backgroundColor: "#ffffff",
                      color: "#1e293b",
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>

              {(principalAmount > 0 || interestAmount > 0) && (
                <div
                  style={{
                    marginTop: "16px",
                    padding: "12px",
                    backgroundColor: "#ffffff",
                    borderRadius: "6px",
                    border: "1px solid #e5e7eb"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "14px", fontWeight: "600", color: "#475569" }}>
                      Total EMI Amount:
                    </span>
                    <span style={{ fontSize: "18px", fontWeight: "700", color: "#92400e" }}>
                      ₹{(principalAmount + interestAmount).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Narration */}
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#475569"
            }}
          >
            Narration <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <textarea
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            rows={2}
            placeholder="Brief description of the transaction"
            style={{
              width: "100%",
              padding: "10px 12px",
              fontSize: "14px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              backgroundColor: "#f8fafc",
              color: "#1e293b",
              outline: "none",
              resize: "vertical",
              fontFamily: "inherit",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Remarks */}
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#475569"
            }}
          >
            Remarks
          </label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={2}
            placeholder="Additional notes (optional)"
            style={{
              width: "100%",
              padding: "10px 12px",
              fontSize: "14px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              backgroundColor: "#f8fafc",
              color: "#1e293b",
              outline: "none",
              resize: "vertical",
              fontFamily: "inherit",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Attachment */}
        <div style={{ marginBottom: "24px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#475569"
            }}
          >
            Attachment
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            style={{
              width: "100%",
              padding: "10px 12px",
              fontSize: "14px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              backgroundColor: "#f8fafc",
              color: "#1e293b",
              outline: "none",
              boxSizing: "border-box",
              cursor: "pointer"
            }}
          />
          {attachment && (
            <div
              style={{
                marginTop: "8px",
                padding: "8px 12px",
                backgroundColor: "#f0fdf4",
                border: "1px solid #86efac",
                borderRadius: "6px",
                fontSize: "13px",
                color: "#166534",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <span>{attachment.name}</span>
              <button
                onClick={() => setAttachment(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#166534",
                  cursor: "pointer",
                  fontSize: "16px",
                  padding: "0 4px"
                }}
              >
                ×
              </button>
            </div>
          )}
        </div>

        <button onClick={handleSubmit} className="save-btn" style={{ backgroundColor: getTransactionColor() }}>
          Save Voucher
        </button>
      </div>
    </div>
  );
}