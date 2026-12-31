import { useState, useEffect } from "react";
import "../input.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import LoadingScreen from "../Loading";
import Select from "react-select";
import * as XLSX from "xlsx-js-style";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { showConfirmationToast } from '../ToastConfirmation';
import { format } from "date-fns";
const config = require("../Apiconfig");

function RequestReport({ }) {
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const requestData = location.state || {};
  const [requestType, setRequestType] = useState("");
  const [searchId, setSearchId] = useState("");
  const [searchEmpId, setSearchEmpId] = useState("");
  const [Status, setStatus] = useState("");
  const [mode, setMode] = useState("");
  const navigate = useNavigate();
  const Location_Code = sessionStorage.getItem('selectedLocationCode')

  useEffect(() => {
    if (requestData.type) {
      setRequestType(requestData.type);
      setStatus(requestData.status || "Pending");
      setMode(requestData.mode);

      console.log(requestData)

      if (requestData.mode === "item") {
        setSearchId(requestData.id);
        setSearchEmpId(requestData.employeeId);
        handleSearch(
          requestData.type,
          requestData.employeeId,
          requestData.id,
          requestData.status,
          requestData.fromDate,
          requestData.toDate,
          requestData.HolidayName
        );
      }

      if (requestData.mode === "type") {
        setSearchId(requestData.id);
        setSearchEmpId(requestData.employeeId);
        handleSearch(
          requestData.type,
          requestData.employeeId,
          requestData.id || 0,
          requestData.status,
        );
      }
    }
  }, []);

  const handleSearch = async (type, employeeId, id, status, fromDate, toDate, HolidayName) => {
    console.log(employeeId);

    const company_code = sessionStorage.getItem("selectedCompanyCode");

    let url = "";
    let body = {};
    const safeId = id ? id.toString() : "";
    const safeEmpId = employeeId ? employeeId.toString() : "";

    if (type === "Leave") {
      url = `${config.apiBaseUrl}/getEmployeeLeaveReport`;

      body = {
        EmployeeId: safeEmpId,
        LeaveStatus: status,
        FromDate: fromDate,
        ToDate: toDate,
        company_code,
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        ReportingManager: sessionStorage.getItem("selectedUserCode"),
      };
    } else if (type === "Loan") {
      url = `${config.apiBaseUrl}/approvalLoanRequestSearch`;

      body = {
        loan_request_id: safeId,
        request_status: status,
        company_code,
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        manager_id: sessionStorage.getItem('selectedUserCode'),
      };
    } else if (type === "Visa") {
      url = `${config.apiBaseUrl}/visaRequestSearch`;

      body = {
        visa_request_id: safeId,
        request_status: status,
        company_code,
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        manager_id: sessionStorage.getItem('selectedUserCode'),
      };
    } else if (type === "Travel") {
      url = `${config.apiBaseUrl}/travel_requestsSearch`;

      body = {
        travel_request_id: safeId,
        request_status: status,
        company_code,
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        manager_id: sessionStorage.getItem('selectedUserCode'),
      };
    } else if (type === "Academic") {
      url = `${config.apiBaseUrl}/GetAcademicRequestDetails`;

      body = {
        company_code,
        Location_Code,
        Info_request_id: requestData.mode === "item" ? Number(safeId) || 0 : 0,
        EmployeeId: requestData.mode === "item" ? safeEmpId : "",
        column_name: "",
        from_date: null,
        to_date: null,
      };
    } else if (type === "Document") {
      url = `${config.apiBaseUrl}/GetDocumentsRequestDetails`;

      body = {
        company_code,
        Location_Code,
        Info_request_id: requestData.mode === "item" ? Number(safeId) || 0 : 0,
        EmployeeId: requestData.mode === "item" ? safeEmpId : "",
        column_name: "",
        from_date: null,
        to_date: null,
      };
    } else if (type === "Asset") {
      url = `${config.apiBaseUrl}/GetAssetRequestDetails`;

      body = {
        company_code,
        Location_Code,
        Info_request_id: requestData.mode === "item" ? Number(safeId) || 0 : 0,
        EmployeeId: requestData.mode === "item" ? safeEmpId : "",
        FieldName: "",
        FromDate: "",
        ToDate: "",
      };
    } else if (type === "Employee") {
      url = `${config.apiBaseUrl}/GetPersonalRequestDetails`;

      body = {
        company_code,
        Location_Code,
        info_request_id: requestData.mode === "item" ? Number(safeId) || 0 : 0,
        EmployeeId: requestData.mode === "item" ? safeEmpId : "",
        column_name: "",
        from_date: null,
        to_date: null,
      };
    } else if (type === "Family") {
      url = `${config.apiBaseUrl}/GetFamilyRequestDetails`;

      body = {
        company_code,
        Location_Code,
        Info_request_id: requestData.mode === "item" ? Number(safeId) || 0 : 0,
        EmployeeId: requestData.mode === "item" ? safeEmpId : "",
        column_name: "",
        from_date: null,
        to_date: null,
      };
    } else if (type === "Comp Off") {
      url = `${config.apiBaseUrl}/compOffRequestReport`;

      body = {
        EmployeeId: safeEmpId,
        Status: status,
        CompanyCode: company_code,
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        HolidayName,
        RepManager: sessionStorage.getItem("selectedUserCode"),
      };
    } else if (type === "Shift Change") {
      url = `${config.apiBaseUrl}/shiftChangeRequestReport`;

      body = {
        employee_id: safeEmpId,
        request_id: safeId,
        request_status: status,
        company_code: company_code,
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        RepManager: sessionStorage.getItem("selectedUserCode"),
      };
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const data = await res.json();
      if (type === "Leave") {
        setLeaveRowData(data);
      } else if (type === "Loan") {
        console.log(data);
        setRowLoanData(data);
      } else if (type === "Visa") {
        setRowVisaData(data);
      } else if (type === "Travel") {
        setRowTavelData(data);
      } else if (type === "Academic") {
        setAcademicRowData(data);
      } else if (type === "Employee") {
        setPersonalRowData(data);
      } else if (type === "Family") {
        setFamilyRowData(data);
      } else if (type === "Document") {
        setDocumentRowData(data);
      } else if (type === "Comp Off") {
        setCompOffRowData(data);
      } else if (type === "Shift Change") {
        setShiftRowData(data);
      }
    }
  };

  const getRequestId = (type, row) => {
    switch (type) {
      case "Leave":
        return row.EmployeeId;

      case "Loan":
        return row.loan_request_id;

      case "Visa":
        return row.visa_request_id;

      case "Travel":
        return row.travel_request_id;

      case "Comp Off":
        return row.Keyfield;

      case "Shift Change":
        return row.request_id;

      default:
        return null;
    }
  };

// const handleApproval = async (type, id, row, isApproved) => {
//   try {
//     const company_code = sessionStorage.getItem("selectedCompanyCode");

//     let url = "";
//     let body = {};
//     const status = isApproved ? "Approved" : "Rejected";

//     if (type === "Leave") {

//       // Validate only while approving Leave
//       if (isApproved) {
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);

//         // row.FromDate format: YYYY-MM-DD
//         const leaveDate = new Date(`${row.FromDate}T00:00:00`);
//         leaveDate.setHours(0, 0, 0, 0);

//         if (leaveDate < today) {
//           toast.warning("Past date leave cannot be approved.");
//           return;
//         }
//       }

//       url = `${config.apiBaseUrl}/LeaveAuthorization`;

//       body = {
//         EmployeeId: id,
//         LeaveStatus: status,
//         FromDate: row.FromDate,
//         company_code: sessionStorage.getItem("selectedCompanyCode"),
//         Location_Code: sessionStorage.getItem("selectedLocationCode"),
//         modified_by: sessionStorage.getItem("selectedUserCode")
//       };

//     } else if (type === "Loan") {
//       url = `${config.apiBaseUrl}/ApprovalLoan`;

//       body = {
//         loan_request_id: id,
//         company_code,
//         Location_Code: sessionStorage.getItem("selectedLocationCode"),
//         request_status: status,
//       };

//     } else if (type === "Visa") {
//       url = `${config.apiBaseUrl}/ApprovalVisa`;

//       body = {
//         visa_request_id: id,
//         company_code,
//         Location_Code: sessionStorage.getItem("selectedLocationCode"),
//         request_status: status,
//         Modified_by: sessionStorage.getItem("selectedUserCode")
//       };

//     } else if (type === "Travel") {
//       url = `${config.apiBaseUrl}/ApprovalTravel`;

//       body = {
//         travel_request_id: id,
//         company_code,
//         Location_Code: sessionStorage.getItem("selectedLocationCode"),
//         request_status: status,
//         modified_by: sessionStorage.getItem("selectedUserCode")
//       };

//     } else if (type === "Comp Off") {
//       url = `${config.apiBaseUrl}/DashboardCompOffApproval`;

//       body = {
//         EmployeeId: row.EmployeeId,
//         Status: status,
//         HolidayDate: row.HolidayDate,
//         ApprovedBy: sessionStorage.getItem("selectedUserCode"),
//         CompanyCode: company_code,
//         Location_Code: sessionStorage.getItem("selectedLocationCode"),
//         ModifiedBy: sessionStorage.getItem("selectedUserCode"),
//         Keyfield: id,
//       };

//     } else if (type === "Shift Change") {
//       url = `${config.apiBaseUrl}/shiftRequestManagerApproval`;

//       body = {
//         request_id: id,
//         company_code,
//         Location_Code: sessionStorage.getItem("selectedLocationCode"),
//         request_status: status,
//         modified_by: sessionStorage.getItem("selectedUserCode"),
//       };
//     }

//     const response = await fetch(url, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(body),
//     });

//     if (response.ok) {
//       toast.success(`${type} ${status} successfully`);
//       handleSearch(requestType, searchEmpId, searchId, Status);
//     } else {
//       const errorData = await response.json();
//       toast.error(errorData.message || "Failed to process request");
//     }
//   } catch (error) {
//     console.error("Approval error:", error);
//     toast.error("Something went wrong");
//   }
// };

const handleApproval = async (type, id, row, isApproved) => {
  const company_code = sessionStorage.getItem("selectedCompanyCode");
  const status = isApproved ? "Approved" : "Rejected";
  const actionText = isApproved ? "approve" : "reject";
  const cancelActionText = isApproved ? "approval" : "rejection";

  // 1. Validate Leave past date BEFORE showing confirmation toast
  if (type === "Leave" && isApproved) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // row.FromDate format: YYYY-MM-DD
    const leaveDate = new Date(`${row.FromDate}T00:00:00`);
    leaveDate.setHours(0, 0, 0, 0);

    if (leaveDate < today) {
      toast.warning("Past date leave cannot be approved.");
      return;
    }
  }

  // 2. Screen / Type-ku yetha maari confirmation message
  const confirmationMessage = `Are you sure you want to ${actionText} this ${type} request?`;

  // 3. Confirmation Toast
  showConfirmationToast(
    confirmationMessage,
    async () => {
      try {
        let url = "";
        let body = {};

        if (type === "Leave") {
          url = `${config.apiBaseUrl}/LeaveAuthorization`;
          body = {
            EmployeeId: id,
            LeaveStatus: status,
            FromDate: row.FromDate,
            company_code,
            Location_Code: sessionStorage.getItem("selectedLocationCode"),
            modified_by: sessionStorage.getItem("selectedUserCode"),
          };
        } else if (type === "Loan") {
          url = `${config.apiBaseUrl}/ApprovalLoan`;
          body = {
            loan_request_id: id,
            company_code,
            Location_Code: sessionStorage.getItem("selectedLocationCode"),
            request_status: status,
          };
        } else if (type === "Visa") {
          url = `${config.apiBaseUrl}/ApprovalVisa`;
          body = {
            visa_request_id: id,
            company_code,
            Location_Code: sessionStorage.getItem("selectedLocationCode"),
            request_status: status,
            Modified_by: sessionStorage.getItem("selectedUserCode"),
          };
        } else if (type === "Travel") {
          url = `${config.apiBaseUrl}/ApprovalTravel`;
          body = {
            travel_request_id: id,
            company_code,
            Location_Code: sessionStorage.getItem("selectedLocationCode"),
            request_status: status,
            modified_by: sessionStorage.getItem("selectedUserCode"),
          };
        } else if (type === "Comp Off") {
          url = `${config.apiBaseUrl}/DashboardCompOffApproval`;
          body = {
            EmployeeId: row.EmployeeId,
            Status: status,
            HolidayDate: row.HolidayDate,
            ApprovedBy: sessionStorage.getItem("selectedUserCode"),
            CompanyCode: company_code,
            Location_Code: sessionStorage.getItem("selectedLocationCode"),
            ModifiedBy: sessionStorage.getItem("selectedUserCode"),
            Keyfield: id,
          };
        } else if (type === "Shift Change") {
          url = `${config.apiBaseUrl}/shiftRequestManagerApproval`;
          body = {
            request_id: id,
            company_code,
            Location_Code: sessionStorage.getItem("selectedLocationCode"),
            request_status: status,
            modified_by: sessionStorage.getItem("selectedUserCode"),
          };
        }

        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });

        if (response.ok) {
          toast.success(`${type} ${status} successfully`);
          handleSearch(requestType, searchEmpId, searchId, Status);
        } else {
          const errorData = await response.json();
          toast.error(errorData.message || "Failed to process request");
        }
      } catch (error) {
        console.error("Approval error:", error);
        toast.error("Something went wrong");
      }
    },
    () => {
      toast.info(`${type} ${cancelActionText} cancelled.`);
    }
  );
};

  //Loan Report Screen Input Fields
  const [rowLoanData, setRowLoanData] = useState([]);
  const [loanReqIdSc, setLoanReqIdSc] = useState("");
  const [empIdLoanDropSc, setEmpIdLoanDropSc] = useState([]);
  const [empIdLoanSc, setEmpIdLoanSc] = useState("");
  const [selectedEmpIdLoanSc, setSelectedEmpIdLoanSc] = useState("");
  const [ReqNoLoanSc, setReqNoLoanSc] = useState("");
  const [loanTypeIdDropSc, setLoanTypeIdDropSc] = useState([]);
  const [loanTypeIdSc, setLoanTypeIdSc] = useState("");
  const [selectedLoanTypeIdSc, setSelectedLoanIypeIdSc] = useState("");
  const [loanAmountFromSc, setLoanAmountFromSc] = useState("");
  const [loanAmountToSc, setLoanAmountToSc] = useState("");
  const [interestRateLoanFromSc, setInterestRateLoanFromSc] = useState("");
  const [interestRateLoanToSc, setInterestRateLoanToSc] = useState("");
  const [repayMonthLoanFromSc, setRepayMonthLoanFromSc] = useState("");
  const [repayMonthLoanToSc, setRepayMonthLoanToSc] = useState("");
  const [monthlyInstallmentLoanFromSc, setMonthlyInstallmentLoanFromSc] = useState("");
  const [monthlyInstallmentLoanToSc, setMonthlyInstallmentLoanToSc] = useState("");
  const [currencyCodeLoanSc, setCurrencyCodeLoanSc] = useState("");
  const [purposeLoanSc, setPurposeLoanSc] = useState("");
  const [repaymentDateLoanFromSc, setRepaymentDateLoanFromSc] = useState("");
  const [repaymentDateLoanToSc, setRepaymentDateLoanToSc] = useState("");

  const [empIdLoanDropGrid, setEmpIdLoanDropGrid] = useState([]);

  const [isSelectedEmpIdLoanSc, setIsSelectedEmpIdLoanSc] = useState(false);
  const [isSelectedLoanTypeSc, setIsSelectedLoanTypeSc] = useState(false);

  const [currencyDropLoanSc, setCurrencyDropLoanSc] = useState([]);
  const [selectedCurrencyLoanSc, setSelectedCurrencyLoanSc] = useState("");
  const [isSelectedCurrencyLoanSc, setIsSelectedCurrencyLoanSc] =
    useState(false);
  const [LoanTypeIdDrop, setLoanTypeIdDrop] = useState([]);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdLoanDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/LoanTypeIdDropDown`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setLoanTypeIdDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getCurrenyCode`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setCurrencyDropLoanSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const filteredOptionEmpIdLoanSc = Array.isArray(empIdLoanDropSc)
    ? empIdLoanDropSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

  const filteredOptionLoanTypeSc = Array.isArray(loanTypeIdDropSc)
    ? loanTypeIdDropSc.map((option) => ({
      value: option?.Loan_Type_ID,
      label: `${option.Loan_Type_ID} - ${option.Loan_Type_Name}`,
    }))
    : [];

  const filteredOptionCurrencyLoanSc = Array.isArray(currencyDropLoanSc)
    ? currencyDropLoanSc.map((option) => ({
      value: option?.attributedetails_name,
      label: option?.attributedetails_name,
    }))
    : [];

  const handleChangeEmpIdLoanSc = (selectedEmpIdSc) => {
    setSelectedEmpIdLoanSc(selectedEmpIdSc);
    setEmpIdLoanSc(selectedEmpIdSc ? selectedEmpIdSc.value : "");
  };

  const handleChangeLoanTypeSc = (selectedLoanTypeIdSc) => {
    setSelectedLoanIypeIdSc(selectedLoanTypeIdSc);
    setLoanTypeIdSc(selectedLoanTypeIdSc ? selectedLoanTypeIdSc.value : "");
  };

  const handleChangeCurrencyLoanSc = (selectedCurrencySc) => {
    setSelectedCurrencyLoanSc(selectedCurrencySc);
    setCurrencyCodeLoanSc(selectedCurrencySc ? selectedCurrencySc.value : "");
  };

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => {
        const emp = val.map((option) => ({
          value: option.EmployeeId,
          label: `${option.EmployeeId} - ${option.First_Name}`,
        }));
        setEmpIdLoanDropGrid(emp);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/GetLoanTypeID`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code: sessionStorage.getItem('selectedLocationCode'),}),
    })
      .then((response) => response.json())
      .then((data) => {
        const loanTypeOptions = data.map((option) => ({
          value: option.loan_type_id,
          label: `${option.loan_type_id} - ${option.Loan_Type_Name}`,
        }));
        setLoanTypeIdDrop(loanTypeOptions);
      })
      // .then((val) => setDPTdrop(val))
      .catch((error) =>
        console.error("Error fetching job data:", error)
      );
  }, []);

  const searchClearLoanInputFields = () => {
    setLoanReqIdSc("");
    setEmpIdLoanSc("");
    setSelectedEmpIdLoanSc("");
    setLoanTypeIdSc("");
    setSelectedLoanIypeIdSc("");
    setLoanAmountFromSc("");
    setLoanAmountToSc("");
    setInterestRateLoanFromSc("");
    setInterestRateLoanToSc("");
    setRepayMonthLoanFromSc("");
    setRepayMonthLoanToSc("");
    setMonthlyInstallmentLoanFromSc("");
    setMonthlyInstallmentLoanToSc("");
    setCurrencyCodeLoanSc("");
    setPurposeLoanSc("");
    setRepaymentDateLoanFromSc("");
    setRepaymentDateLoanToSc("");
  };

  const columnLoanDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  true
                )
              }
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  false
                )
              }
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Loan Request ID",
      field: "loan_request_id",
      editable: false,
    },
    {
      headerName: "Employee ID",
      field: "employee_id",
      editable: false,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: empIdLoanDropGrid.map((d) => d.value),
      },
      valueFormatter: (params) => {
        const dept = empIdLoanDropGrid.find((d) => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    // {
    //   headerName: "Request Number",
    //   field: "request_number",
    //   editable: false,
    // },
    {
      headerName: "Loan Type ID",
      field: "loan_type_id",
      editable: false,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: LoanTypeIdDrop.map(d => d.value),
      },
      valueFormatter: (params) => {
        const loanType = LoanTypeIdDrop.find(d => d.value === params.value);
        return loanType ? loanType.label : params.value;
      },
    },
    {
      headerName: "Loan Type Name",
      field: "Loan_Type_Name",
      editable: false,
    },
    {
      headerName: "Loan Amount",
      field: "loan_amount",
      editable: false,
    },
    {
      headerName: "Interest Rate",
      field: "interest_rate",
      editable: false,
    },
    {
      headerName: "Repayment Months",
      field: "repayment_months",
      editable: false,
    },
    {
      headerName: "Monthly Installment",
      field: "monthly_installment",
      editable: false,
    },
    {
      headerName: "Currency Code",
      field: "currency_code",
      editable: false,
    },
    {
      headerName: "Purpose",
      field: "purpose",
      editable: false,
    },
    {
      headerName: "Request Status",
      field: "request_status",
      editable: false,
    },
    {
      headerName: "Repayment Date",
      field: "repayment_date",
      editable: false,
    },
    {
      headerName: "Keyfield",
      field: "keyfield",
      editable: false,
      hide: true,
    },
  ];

  const gridLoanOptions = {
    pagination: true,
    paginationPageSize: 10,
  };

  const handLoanSearch = async () => {
    setLoading(true);
    try {
      const body = {
        loan_request_id: loanReqIdSc,
        employee_id: empIdLoanSc,
        request_number: ReqNoLoanSc,
        loan_type_id: loanTypeIdSc,
        LoanAmountFrom: loanAmountFromSc ? loanAmountFromSc : 0,
        LoanAmountTo: loanAmountToSc ? loanAmountToSc : 0,
        InterestRateFrom: interestRateLoanFromSc ? interestRateLoanFromSc : 0,
        InterestRateTo: interestRateLoanToSc ? interestRateLoanToSc : 0,
        RepaymentMonthsFrom: repayMonthLoanFromSc,
        RepaymentMonthsTo: repayMonthLoanToSc,
        MonthlyInstallmentFrom: monthlyInstallmentLoanFromSc ? monthlyInstallmentLoanFromSc : 0,
        MonthlyInstallmentTo: monthlyInstallmentLoanToSc ? monthlyInstallmentLoanToSc : 0,
        currency_code: currencyCodeLoanSc,
        purpose: purposeLoanSc,
        request_status: "pending",
        RepaymentDateFrom: repaymentDateLoanFromSc,
        RepaymentDateTo: repaymentDateLoanToSc,
        company_code: sessionStorage.getItem("selectedCompanyCode"),
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        manager_id: sessionStorage.getItem('selectedUserCode'),
      };

      const response = await fetch(`${config.apiBaseUrl}/approvalLoanRequestSearch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const fetchedData = await response.json();
        setRowLoanData(fetchedData);
      } else if (response.status === 404) {
        console.log("Data Not found");
        toast.warning("Data Not found");
        setRowLoanData([]);
      } else {
        const errorResponse = await response.json();
        toast.warning(errorResponse.message || "Failed to insert sales data");
        console.error(errorResponse.details || errorResponse.message);
        setRowLoanData([]);
      }
    } catch (error) {
      console.error("Error fetching search data:", error);
      toast.error("Error fetching search data:", error);
      setRowLoanData([]);
    } finally {
      setLoading(false);
    }
  };

  const reloadGridLoanData = () => {
    setRowLoanData([]);
    searchClearLoanInputFields();
  };

  const getCSSVariable = (variableName) => {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  };

  const transformRowLoanData = (data) => {
    return data.map((row) => {
      const empObj = empIdLoanDropGrid.find((d) => d.value === row.employee_id);

      const empName = empObj
        ? empObj.label.split(" - ").slice(1).join(" - ")
        : "";

      return {
        "Loan Request ID": row.loan_request_id || "",
        "Employee ID": `${row.employee_id} - ${empName}` || "",
        "Loan Type ID": row.loan_type_id || "",
        "Loan Type Name": row.Loan_Type_Name || "",
        "Loan Amount": row.loan_amount || "",
        "Interest Rate": row.interest_rate || "",
        "Repayment Months": row.repayment_months || "",
        "Monthly Installment": row.monthly_installment || "",
        "Currency Code": row.currency_code || "",
        Purpose: row.purpose || "",
        "Request Status": row.request_status || "",
        "Repayment Date": row.repayment_date || "",
      };
    });
  };

  const handleExportToExcelLoan = () => {
    if (!rowLoanData || rowLoanData.length === 0) {
      toast.warning("There is no data to export.");
      return;
    }

    const screenName = "Loan Request Search Report";
    const company = sessionStorage.getItem("selectedCompanyName") || "";

    /* ================= THEME COLORS ================= */

    const titleBg = getCSSVariable("--but").replace("#", "");
    const tableHeaderBg = getCSSVariable("--ag-header").replace("#", "");
    const fontColor = getCSSVariable("--font-color").replace("#", "");
    const altRowBg = getCSSVariable("--ag-row").replace("#", "");

    /* ================= HEADER ================= */

    const headerData = [
      [screenName],
      company ? [`Company Name: ${company}`] : [],
      [],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(headerData);

    /* ================= TABLE DATA ================= */

    const transformedData = transformRowLoanData(rowLoanData);

    XLSX.utils.sheet_add_json(worksheet, transformedData, {
      origin: `A${headerData.length + 1}`,
    });

    const range = XLSX.utils.decode_range(worksheet["!ref"]);
    const headerRowIndex = headerData.length;

    /* ================= TITLE STYLE ================= */

    worksheet["A1"].s = {
      font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: titleBg } },
      alignment: { horizontal: "center", vertical: "center" },
    };

    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: Object.keys(transformedData[0]).length - 1 },
      },
    ];

    /* ================= TABLE HEADER STYLE ================= */

    const totalColumns = Object.keys(transformedData[0]).length;

    for (let C = 0; C < totalColumns; C++) {
      const cell =
        worksheet[XLSX.utils.encode_cell({ r: headerRowIndex, c: C })];

      if (!cell) continue;

      cell.s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: tableHeaderBg } },
        alignment: { horizontal: "center" },
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
      };
    }

    /* ================= TABLE BODY STYLE ================= */

    for (let R = headerRowIndex + 1; R <= range.e.r; R++) {
      for (let C = 0; C < totalColumns; C++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];

        if (!cell) continue;

        cell.s = {
          font: { color: { rgb: fontColor } },
          fill: R % 2 === 0 ? { fgColor: { rgb: altRowBg } } : undefined,
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };
      }
    }

    /* ================= COLUMN WIDTH ================= */

    worksheet["!cols"] = Array(totalColumns).fill({ wch: 22 });

    /* ================= EXPORT ================= */

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Loan Request");

    XLSX.writeFile(workbook, "Loan_Request_Search_Report.xlsx");
  };

  //Visa Report Screen Input Field
  const [rowVisaData, setRowVisaData] = useState([]);
  const [visaRequestIdSc, setVisaRequestIdSc] = useState("");
  const [empIdDropVisaSc, setEmpIdDropVisaSc] = useState([]);
  const [empIdVisaSc, setEmpIdVisaSc] = useState("");
  const [selectedEmpIdVisaSc, setSelectedEmpIdVisaSc] = useState("");
  const [passportIdVisaSc, setPassportIdVisaSc] = useState("");
  const [countryIdDropVisaSc, setCountyIdDropVisaSc] = useState([]);
  const [countryIdVisaSc, setCountryIdVisaSc] = useState("");
  const [selectedCountryIdVisaSc, setSelectedCountryIdVisaSc] = useState("");
  const [visaTypeDropSc, setVisaTypeDropSc] = useState([]);
  const [visaTypeSc, setVisaTypeSc] = useState("");
  const [selectedVisaTypeSc, setSelectedVisaTypeSc] = useState("");
  const [purposeVisaSc, setPurposeVisaSc] = useState("");
  const [travelStartDateVisaSc, setTravelStartDateVisaSc] = useState("");
  const [travelEndDateVisaSc, setTravelEndDateVisaSc] = useState("");
  const [reqStatusDropVisaSc, setReqStatusDropVisaSc] = useState([]);
  const [reqStatusVisaSc, setReqStatusVisaSc] = useState("");
  const [selectedReqStatusVisaSc, setSelectedReqStatusVisaSc] = useState("");
  const [priorityDropVisaSc, setPriorityDropVisaSc] = useState([]);
  const [priorityVisaSc, setPriorityVisaSc] = useState("");
  const [selectedPriorityVisaSc, setSelectedPriorityVisaSc] = useState("");
  const [sponsorNameVisaSc, setSponsorNameVisaSc] = useState("");
  const [estimatedCostVisaSc, setEstimatedCostVisaSc] = useState("");
  const [remarksVisaSc, setRemarksVisaSc] = useState("");

  const [isSelectedEmpIdVisaSc, setIsSelectedEmpIdVisaSc] = useState(false);
  const [isSelectedCountryIdVisaSc, setIsSelectedCountryIdVisaSc] =
    useState(false);
  const [isSelectedVisaTypeSc, setIsSelectedVisaTypeSc] = useState(false);
  const [isSelectedReqStatusVisaSc, setIsSelectedReqStatusVisaSc] =
    useState(false);
  const [isSelectedPriorityVisaSc, setIsSelectedPriorityVisaSc] =
    useState(false);

  const [empIdVisaDropGrid, setEmpIdVisaDropGrid] = useState([]);
  const [countryIdVisaDropGrid, setCountyIdVisaDropGrid] = useState([]);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdDropVisaSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/GetCountry`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setCountyIdDropVisaSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getVisaType`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setVisaTypeDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getPriority`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setPriorityDropVisaSc(val));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getLeaveStatus`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setReqStatusDropVisaSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const filteredOptionEmpIdVisaSc = Array.isArray(empIdDropVisaSc)
    ? empIdDropVisaSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

  const filteredOptionCountryIdVisaSc = Array.isArray(countryIdDropVisaSc)
    ? countryIdDropVisaSc.map((option) => ({
      value: option?.Country_Code,
      label: `${option?.Country_Code} - ${option?.Country_Name}`,
    }))
    : [];

  const filteredOptionVisaTypeSc = Array.isArray(visaTypeDropSc)
    ? visaTypeDropSc.map((option) => ({
      value: option?.attributedetails_name,
      label: option?.attributedetails_name,
    }))
    : [];

  const filteredOptionPriorityVisaSc = Array.isArray(priorityDropVisaSc)
    ? priorityDropVisaSc.map((option) => ({
      value: option?.attributedetails_name,
      label: option?.attributedetails_name,
    }))
    : [];

  const filteredOptionReqStatusVisaSc = Array.isArray(reqStatusDropVisaSc)
    ? [
      { value: "All", label: "All" },
      ...reqStatusDropVisaSc.map((option) => ({
        value: option?.attributedetails_name,
        label: option?.attributedetails_name,
      })),
    ]
    : [{ value: "All", label: "All" }];

  const handleChangeEmpIdVisaSc = (selectedEmpIdVisaSc) => {
    setSelectedEmpIdVisaSc(selectedEmpIdVisaSc);
    setEmpIdVisaSc(selectedEmpIdVisaSc ? selectedEmpIdVisaSc.value : "");
  };

  const handleChangeCountryIdVisaSc = (selectedCountryIdVisaSc) => {
    setSelectedCountryIdVisaSc(selectedCountryIdVisaSc);
    setCountryIdVisaSc(
      selectedCountryIdVisaSc ? selectedCountryIdVisaSc.value : "",
    );
  };

  const handleChangePriorityVisaSc = (selectedPriorityVisaSc) => {
    setSelectedPriorityVisaSc(selectedPriorityVisaSc);
    setPriorityVisaSc(
      selectedPriorityVisaSc ? selectedPriorityVisaSc.value : "",
    );
  };

  const handleChangeVisaTypeSc = (selectedVisaTypeSc) => {
    setSelectedVisaTypeSc(selectedVisaTypeSc);
    setVisaTypeSc(selectedVisaTypeSc ? selectedVisaTypeSc.value : "");
  };

  const handleChangeReqStatusVisaSc = (selectedReqStatusVisaSc) => {
    setSelectedReqStatusVisaSc(selectedReqStatusVisaSc);
    setReqStatusVisaSc(
      selectedReqStatusVisaSc ? selectedReqStatusVisaSc.value : "",
    );
  };

  const formatDate = (isoDateString) => {
    const date = new Date(isoDateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => {
        const emp = val.map((option) => ({
          value: option.EmployeeId,
          label: `${option.EmployeeId} - ${option.First_Name}`,
        }));
        setEmpIdVisaDropGrid(emp);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/GetCountry`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => {
        const country = val.map((option) => ({
          value: option.Country_Code,
          label: `${option.Country_Code} - ${option.Country_Name}`,
        }));
        setCountyIdVisaDropGrid(country);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const searchClearVisaInputFields = () => {
    setVisaRequestIdSc("");
    setEmpIdVisaSc("");
    setSelectedEmpIdVisaSc("");
    setPassportIdVisaSc("");
    setCountryIdVisaSc("");
    setSelectedCountryIdVisaSc("");
    setVisaTypeSc("");
    setSelectedVisaTypeSc("");
    setPurposeVisaSc("");
    setTravelStartDateVisaSc("");
    setTravelEndDateVisaSc("");
    setReqStatusVisaSc("");
    setSelectedReqStatusVisaSc("");
    setPriorityVisaSc("");
    setSelectedPriorityVisaSc("");
    setSponsorNameVisaSc("");
    setEstimatedCostVisaSc("");
    setRemarksVisaSc("");
  };

  const columnVisaDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  true
                )
              }
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  false
                )
              }
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Visa Request ID",
      field: "visa_request_id",
      editable: false,
    },
    {
      headerName: "Employee ID",
      field: "employee_id",
      editable: false,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: empIdVisaDropGrid.map((d) => d.value),
      },
      valueFormatter: (params) => {
        const dept = empIdVisaDropGrid.find((d) => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Passport ID",
      field: "passport_id",
      editable: true,
    },
    {
      headerName: "Country ID",
      field: "destination_country_id",
      editable: false,
      cellStyle: { textAlign: "left" },
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: countryIdVisaDropGrid.map((d) => d.value),
      },
      valueFormatter: (params) => {
        const dept = countryIdVisaDropGrid.find(
          (d) => d.value === params.value,
        );
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Visa Type",
      field: "visa_type_id",
      editable: false,
      cellStyle: { textAlign: "left" },
    },
    {
      headerName: "Purpose",
      field: "purpose",
      editable: false,
    },
    {
      headerName: "Travel Start Date",
      field: "travel_start_date",
      editable: false,
    },
    {
      headerName: "Travel End Date",
      field: "travel_end_date",
      editable: false,
    },
    {
      headerName: "Request Status",
      field: "request_status",
      editable: false,
      cellStyle: { textAlign: "left" },
    },
    {
      headerName: "Request Number",
      field: "request_number",
      editable: false,
    },
    {
      headerName: "Priority Level",
      field: "priority_level",
      editable: false,
      cellStyle: { textAlign: "left" },
    },
    {
      headerName: "Sponsor Name",
      field: "sponsor_name",
      editable: false,
    },
    {
      headerName: "Estimated Cost",
      field: "estimated_cost",
      editable: false,
    },
    {
      headerName: "Remarks",
      field: "Remarks",
      editable: false,
    },
    {
      headerName: "Keyfield",
      field: "keyfield",
      editable: false,
      hide: true,
    },
  ];

  const gridVisaOptions = {
    pagination: true,
    paginationPageSize: 10,
  };

  const handleVisaSearch = async () => {
    setLoading(true);
    try {
      const body = {
        visa_request_id: visaRequestIdSc,
        employee_id: empIdVisaSc,
        passport_id: passportIdVisaSc,
        destination_country_id: countryIdVisaSc,
        visa_type_id: visaTypeSc,
        purpose: purposeVisaSc,
        travel_start_date: travelStartDateVisaSc,
        travel_end_date: travelEndDateVisaSc,
        request_status: reqStatusVisaSc,
        priority_level: priorityVisaSc,
        sponsor_name: sponsorNameVisaSc,
        estimated_cost: estimatedCostVisaSc ? estimatedCostVisaSc : 0,
        Remarks: remarksVisaSc,
        company_code: sessionStorage.getItem("selectedCompanyCode"),
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        manager_id: sessionStorage.getItem('selectedUserCode'),
      };

      const response = await fetch(`${config.apiBaseUrl}/visaRequestSearch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const fetchedData = await response.json();
        setRowVisaData(fetchedData);
      } else if (response.status === 404) {
        console.log("Data Not found");
        toast.warning("Data Not found");
        setRowVisaData([]);
      } else {
        const errorResponse = await response.json();
        toast.warning(errorResponse.message || "Failed to insert sales data");
        console.error(errorResponse.details || errorResponse.message);
        setRowVisaData([]);
      }
    } catch (error) {
      console.error("Error fetching search data:", error);
      toast.error("Error fetching search data:", error);
      setRowVisaData([]);
    } finally {
      setLoading(false);
    }
  };

  const reloadGridVisaData = () => {
    setRowVisaData([]);
    searchClearVisaInputFields();
  };

  const transformRowVisaData = (data) => {
    return data.map((row) => {
      const empObj = empIdVisaDropGrid.find((d) => d.value === row.employee_id);

      const empName = empObj
        ? empObj.label.split(" - ").slice(1).join(" - ")
        : "";

      const countryObj = countryIdVisaDropGrid.find(
        (d) => d.value === row.destination_country_id,
      );

      const countryName = countryObj
        ? countryObj.label.split(" - ").slice(1).join(" - ")
        : "";

      return {
        "Visa Request ID": row.visa_request_id || "",
        "Employee ID": `${row.employee_id} - ${empName}` || "",
        "Passport ID": row.passport_id || "",
        "Country ID": `${row.destination_country_id} - ${countryName}` || "",
        "Visa Type": row.visa_type_id || "",
        Purpose: row.purpose || "",
        "Travel Start Date": row.travel_start_date || "",
        "Travel End Date": row.travel_end_date || "",
        "Request Status": row.request_status || "",
        "Request Number": row.request_number || "",
        "Priority Level": row.priority_level || "",
        "Sponsor Name": row.sponsor_name || "",
        "Estimated Cost": row.estimated_cost || "",
        Remarks: row.Remarks || "",
      };
    });
  };

  const handleExportToExcelVisa = () => {
    if (!rowVisaData || rowVisaData.length === 0) {
      toast.warning("There is no data to export.");
      return;
    }

    const screenName = "Visa Request Search Report";
    const company = sessionStorage.getItem("selectedCompanyName") || "";

    /* ================= THEME COLORS ================= */

    const titleBg = getCSSVariable("--but").replace("#", "");
    const tableHeaderBg = getCSSVariable("--ag-header").replace("#", "");
    const fontColor = getCSSVariable("--font-color").replace("#", "");
    const altRowBg = getCSSVariable("--ag-row").replace("#", "");

    /* ================= HEADER ================= */

    const headerData = [
      [screenName],
      company ? [`Company Name: ${company}`] : [],
      [],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(headerData);

    /* ================= TABLE DATA ================= */

    const transformedData = transformRowVisaData(rowVisaData);

    XLSX.utils.sheet_add_json(worksheet, transformedData, {
      origin: `A${headerData.length + 1}`,
    });

    const range = XLSX.utils.decode_range(worksheet["!ref"]);
    const headerRowIndex = headerData.length;

    /* ================= TITLE STYLE ================= */

    worksheet["A1"].s = {
      font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: titleBg } },
      alignment: { horizontal: "center", vertical: "center" },
    };

    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: Object.keys(transformedData[0]).length - 1 },
      },
    ];

    /* ================= TABLE HEADER STYLE ================= */

    const totalColumns = Object.keys(transformedData[0]).length;

    for (let C = 0; C < totalColumns; C++) {
      const cell =
        worksheet[XLSX.utils.encode_cell({ r: headerRowIndex, c: C })];

      if (!cell) continue;

      cell.s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: tableHeaderBg } },
        alignment: { horizontal: "center" },
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
      };
    }

    /* ================= TABLE BODY STYLE ================= */

    for (let R = headerRowIndex + 1; R <= range.e.r; R++) {
      for (let C = 0; C < totalColumns; C++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];

        if (!cell) continue;

        cell.s = {
          font: { color: { rgb: fontColor } },
          fill: R % 2 === 0 ? { fgColor: { rgb: altRowBg } } : undefined,
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };
      }
    }

    /* ================= COLUMN WIDTH ================= */

    worksheet["!cols"] = Array(totalColumns).fill({ wch: 22 });

    /* ================= EXPORT ================= */

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Visa Request");

    XLSX.writeFile(workbook, "Visa_Request_Search_Report.xlsx");
  };

  //Travel Report Screen Input Fields
  const [rowTravelData, setRowTavelData] = useState([]);
  const [travelReqIdSc, setTravelReqIdSc] = useState("");
  const [empIdTravelDropSc, setEmpIdTravelDropSc] = useState([]);
  const [selectedEmpIdTravelSc, setSelectedEmpIdTravelSc] = useState("");
  const [empIdTravelSc, setEmpIdTravelSc] = useState("");
  const [DepTravelDropSc, setDepTravelDropSc] = useState([]);
  const [selectedDepTravelSc, setSelectedDepTravelSc] = useState("");
  const [depTravelSc, setDepTravelSc] = useState("");
  const [travelTypeSc, setTravelTypeSc] = useState("");
  const [countryTravelSc, setCountryTravelSc] = useState("");
  const [destinationTravelSc, setDestinationTravelSc] = useState("");
  const [purposeTravelSc, setPurposeTravelSc] = useState("");
  const [travelStartDateSc, setTravelStartDateSc] = useState("");
  const [travelEndDateSc, setTravelEndDateSc] = useState("");
  const [transportModeTravel, setTransportModeTravel] = useState("");
  const [accReqTravelSc, setAccReqTravelSc] = useState("");
  const [estimatedCostTravel, setEstimatedCostTravel] = useState("");
  const [currencyTravelDropSc, setCurrencyTravelDropSc] = useState([]);
  const [selectedCurrencyTravelSc, setSelectedCurrencyTravelSc] = useState("");
  const [currencyTravelSc, setCurrencyTravelSc] = useState("");
  const [remarksTravelSc, setRemarksTravelSc] = useState("");
  const [priorityDropTravelSc, setPriorityDropTravelSc] = useState([]);
  const [priorityTravelSc, setPriorityTravelSc] = useState("");
  const [selectedPriorityTravelSc, setSelectedPriorityTravelSc] = useState("");
  const [managerDropTravelSc, setManagerDropTravelSc] = useState([]);
  const [managerTravelSc, setManagerTravelSc] = useState("");
  const [selectedManagerTravelSc, setSelectedManagerTravelSc] = useState("");

  const [isSelectedEmpIdTravelSc, setIsSelectedEmpIdTravelSc] = useState(false);
  const [isSelectedDepTravelSc, setIsSelectedDepTravelSc] = useState(false);
  const [isSelectedCurrencyTravelSc, setIsSelectedCurrencyTravelSc] =
    useState(false);
  const [isSelectedPriorityTravelSc, setIsSelectedPriorityTravelSc] =
    useState(false);
  const [isSelectedManagerTravelSc, setIsSelectedManagerTravelSc] =
    useState(false);

  const [empIdTravelDropGrid, setEmpIdTravelDropGrid] = useState([]);
  const [depTavelDropGrid, setDepTavelDropGrid] = useState([]);
  const [depmanagerDropGrid, setDepmanagerDropGrid] = useState([]);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/DeptID`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setDepTravelDropSc(val));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdTravelDropSc(val));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/ESSManager`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code: sessionStorage.getItem('selectedLocationCode'), }),
    })
      .then((data) => data.json())
      .then((val) => setManagerDropTravelSc(val));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getPriority`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setPriorityDropTravelSc(val));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getCurrenyCode`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setCurrencyTravelDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const filteredOptionDepTravel = Array.isArray(DepTravelDropSc)
    ? DepTravelDropSc.map((option) => ({
      value: option?.dept_id,
      label: `${option?.dept_id}-${option?.dept_name}`,
    }))
    : [];

  const filteredOptionEmpIdTravel = Array.isArray(empIdTravelDropSc)
    ? empIdTravelDropSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

  const filteredOptionManagerTravel = Array.isArray(managerDropTravelSc)
    ? managerDropTravelSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.full_name}`,
    }))
    : [];

  const filteredOptionPriorityTravel = Array.isArray(priorityDropTravelSc)
    ? priorityDropTravelSc.map((option) => ({
      value: option?.attributedetails_name,
      label: option?.attributedetails_name,
    }))
    : [];

  const filteredOptionCurrencyTravel = Array.isArray(currencyTravelDropSc)
    ? currencyTravelDropSc.map((option) => ({
      value: option?.attributedetails_name,
      label: option?.attributedetails_name,
    }))
    : [];

  const handleChangeDepTravel = (selectedDepTravelSc) => {
    setSelectedDepTravelSc(selectedDepTravelSc);
    setDepTravelSc(selectedDepTravelSc ? selectedDepTravelSc.value : "");
  };

  const handleChangeEmpIdTravel = (selectedEmpIdTravelSc) => {
    setSelectedEmpIdTravelSc(selectedEmpIdTravelSc);
    setEmpIdTravelSc(selectedEmpIdTravelSc ? selectedEmpIdTravelSc.value : "");
  };

  const handleChangeManagerTravel = (selectedManagerTravelSc) => {
    setSelectedManagerTravelSc(selectedManagerTravelSc);
    setManagerTravelSc(
      selectedManagerTravelSc ? selectedManagerTravelSc.value : "",
    );
  };

  const handleChangePriorityTravel = (selectedPriorityTravelSc) => {
    setSelectedPriorityTravelSc(selectedPriorityTravelSc);
    setPriorityTravelSc(
      selectedPriorityTravelSc ? selectedPriorityTravelSc.value : "",
    );
  };

  const handleChangeTravelCurrency = (selectedCurrencyTravelSc) => {
    setSelectedCurrencyTravelSc(selectedCurrencyTravelSc);
    setCurrencyTravelSc(
      selectedCurrencyTravelSc ? selectedCurrencyTravelSc.value : "",
    );
  };

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => {
        const emp = val.map((option) => ({
          value: option.EmployeeId,
          label: `${option.EmployeeId} - ${option.First_Name}`,
        }));
        setEmpIdTravelDropGrid(emp);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/DeptID`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => {
        const department = val.map((option) => ({
          value: option?.dept_id,
          label: `${option?.dept_id}-${option?.dept_name}`,
        }));
        setDepTavelDropGrid(department);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/ESSManager`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code: sessionStorage.getItem('selectedLocationCode'), }),
    })
      .then((data) => data.json())
      .then((val) => {
        const Manager = val.map((option) => ({
          value: option?.EmployeeId,
          label: `${option?.EmployeeId}-${option?.full_name}`,
        }));
        setDepmanagerDropGrid(Manager);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const searchClearTravelInputFields = () => {
    setTravelReqIdSc("");
    setSelectedEmpIdTravelSc("");
    setEmpIdTravelSc("");
    setSelectedDepTravelSc("");
    setDepTravelSc("");
    setTravelTypeSc("");
    setCountryTravelSc("");
    setDestinationTravelSc("");
    setPurposeTravelSc("");
    setTravelStartDateSc("");
    setTravelEndDateSc("");
    setTransportModeTravel("");
    setAccReqTravelSc("");
    setEstimatedCostTravel("");
    setSelectedCurrencyTravelSc("");
    setCurrencyTravelSc("");
    setRemarksTravelSc("");
    setPriorityTravelSc("");
    setSelectedPriorityTravelSc("");
    setManagerTravelSc("");
    setSelectedManagerTravelSc("");
  };

  const columnTravelDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approve"
              aria-label="Approve"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  true
                )
              }
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Reject"
              aria-label="Reject"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  false
                )
              }
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Travel Request ID",
      field: "travel_request_id",
      editable: false,
    },
    {
      headerName: "Employee ID",
      field: "employee_id",
      editable: false,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: empIdTravelDropGrid.map((d) => d.value),
      },
      valueFormatter: (params) => {
        const dept = empIdTravelDropGrid.find((d) => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Department",
      field: "department_id",
      editable: false,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: depTavelDropGrid.map((d) => d.value),
      },
      valueFormatter: (params) => {
        const dept = depTavelDropGrid.find((d) => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Travel Type",
      field: "travel_type",
      editable: false,
    },
    {
      headerName: "Destination Country",
      field: "destination_country_id",
      editable: false,
    },
    {
      headerName: "Destination City",
      field: "destination_city",
      editable: false,
    },
    {
      headerName: "Purpose of Travel",
      field: "purpose_of_travel",
      editable: false,
    },
    {
      headerName: "Start Date",
      field: "travel_start_date",
      editable: false,
    },
    {
      headerName: "End Date",
      field: "travel_end_date",
      editable: false,
    },
    {
      headerName: "Transport Mode",
      field: "transport_mode",
      editable: false,
    },
    {
      headerName: "Accommodation Required",
      field: "accommodation_required",
      editable: false,
    },
    {
      headerName: "Estimated Cost",
      field: "estimated_cost",
      editable: true,
    },
    {
      headerName: "Currency Code",
      field: "currency_code",
      editable: false,
    },
    {
      headerName: "Request Status",
      field: "request_status",
      editable: false,
    },
    {
      headerName: "Remarks",
      field: "Remarks",
      editable: false,
    },
    {
      headerName: "Priority",
      field: "priority_level",
      editable: false,
    },
    {
      headerName: "Manager",
      field: "manager_id",
      editable: false,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: depmanagerDropGrid.map((d) => d.value),
      },
      valueFormatter: (params) => {
        const Manager = depmanagerDropGrid.find((d) => d.value === params.value);
        return Manager ? Manager.label : params.value;
      },
    },    {
      headerName: "Keyfield",
      field: "keyfield",
      hide: true,
    },
  ];

  const gridOptions = {
    pagination: true,
    paginationPageSize: 10,
  };

  const handleTravelSearch = async () => {
    setLoading(true);

    try {
      const body = {
        travel_request_id: travelReqIdSc || null,
        employee_id: empIdTravelSc || "",
        department_id: depTravelSc || "",
        travel_type: travelTypeSc || "",
        destination_country_id: countryTravelSc || null,
        destination_city: destinationTravelSc || "",
        purpose_of_travel: purposeTravelSc || "",
        travel_start_date: travelStartDateSc || null,
        travel_end_date: travelEndDateSc || null,
        transport_mode: transportModeTravel || "",
        accommodation_required: accReqTravelSc || null,
        estimated_cost: estimatedCostTravel || null,
        currency_code: currencyTravelSc || "",
        request_status: "Pending",
        Remarks: remarksTravelSc || "",
        priority_level: priorityTravelSc || "",
        manager_id: managerTravelSc || null,
        company_code: sessionStorage.getItem("selectedCompanyCode"),
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        manager_id: sessionStorage.getItem('selectedUserCode'),
      };

      const response = await fetch(
        `${config.apiBaseUrl}/travel_requestsSearch`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );

      if (response.ok) {
        const fetchedData = await response.json();
        setRowTavelData(fetchedData);
      } else if (response.status === 404) {
        toast.warning("Data Not found");
        setRowTavelData([]);
      } else {
        const errorResponse = await response.json();
        toast.warning(errorResponse.message || "Search failed");
        setRowTavelData([]);
      }
    } catch (error) {
      console.error("Error fetching search data:", error);
      toast.error("Error fetching search data: " + error.message);
      setRowTavelData([]);
    } finally {
      setLoading(false);
    }
  };

  const reloadGridTravelData = () => {
    setRowTavelData([]);
    searchClearTravelInputFields();
  };

  const transformRowTravelData = (data) => {
    return data.map((row) => {
      const empObj = empIdTravelDropGrid.find(
        (d) => d.value === row.employee_id,
      );

      const empName = empObj
        ? empObj.label.split(" - ").slice(1).join(" - ")
        : "";

      const depObj = depTavelDropGrid.find(
        (d) => d.value === row.destination_country_id,
      );

      const depName = depObj
        ? depObj.label.split(" - ").slice(1).join(" - ")
        : "";

      return {
        "Travel Request ID": row.travel_request_id || "",
        "Employee ID": `${row.employee_id} - ${empName}` || "",
        Department: `${row.department_id} - ${depName}` || "",
        "Travel Type": row.travel_type || "",
        "Destination Country": row.destination_country_id || "",
        "Destination City": row.destination_city || "",
        "Start Date": row.travel_start_date || "",
        "End Date": row.travel_end_date || "",
        "Transport Mode": row.transport_mode || "",
        "Estimated Cost": row.estimated_cost || "",
        Currency: row.currency_code || "",
        Status: row.request_status || "",
        Remarks: row.Remarks || "",
        Priority: row.priority_level || "",
        Manager: row.manager_id || "",
      };
    });
  };

  const handleExportToExcelTravel = () => {
    if (!rowTravelData || rowTravelData.length === 0) {
      toast.warning("There is no data to export.");
      return;
    }

    const screenName = "Travel Requests Search Report";
    const company = sessionStorage.getItem("selectedCompanyName") || "";

    const titleBg = getCSSVariable("--but").replace("#", "");
    const tableHeaderBg = getCSSVariable("--ag-header").replace("#", "");
    const fontColor = getCSSVariable("--font-color").replace("#", "");
    const altRowBg = getCSSVariable("--ag-row").replace("#", "");

    const headerData = [
      [screenName],
      company ? [`Company Name: ${company}`] : [],
      [],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(headerData);

    const transformedData = transformRowTravelData(rowTravelData);

    XLSX.utils.sheet_add_json(worksheet, transformedData, {
      origin: `A${headerData.length + 1}`,
    });

    const range = XLSX.utils.decode_range(worksheet["!ref"]);
    const headerRowIndex = headerData.length;

    worksheet["A1"].s = {
      font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: titleBg } },
      alignment: { horizontal: "center", vertical: "center" },
    };

    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: Object.keys(transformedData[0]).length - 1 },
      },
    ];

    const totalColumns = Object.keys(transformedData[0]).length;

    for (let C = 0; C < totalColumns; C++) {
      const cell =
        worksheet[XLSX.utils.encode_cell({ r: headerRowIndex, c: C })];

      if (!cell) continue;

      cell.s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: tableHeaderBg } },
        alignment: { horizontal: "center" },
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
      };
    }

    for (let R = headerRowIndex + 1; R <= range.e.r; R++) {
      for (let C = 0; C < totalColumns; C++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];

        if (!cell) continue;

        cell.s = {
          font: { color: { rgb: fontColor } },
          fill: R % 2 === 0 ? { fgColor: { rgb: altRowBg } } : undefined,
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };
      }
    }

    worksheet["!cols"] = Array(totalColumns).fill({ wch: 22 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Travel Requests");

    XLSX.writeFile(workbook, "Travel_Requests_Search_Report.xlsx");
  };

  const goBack = () => {
    navigate("/ESSDashboard");
  };

  //Leave Request Screen Input Fields
  const [leaveRowData, setLeaveRowData] = useState([]);
  const [leaveFromDate, setLeaveFromDate] = useState("");
  const [leaveToDate, setLeaveToDate] = useState("");
  const [leaveDrop, setLeaveDrop] = useState([]);
  const [leaveType, setLeaveType] = useState("");
  const [selectedLeave, setSelectedLeave] = useState("");
  const [isSearchLeave, setIsSearchLeave] = useState(false);

  useEffect(() => {
    fetch(`${config.apiBaseUrl}/getapplyLeavetype`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        company_code: sessionStorage.getItem("selectedCompanyCode"),
        Location_Code: sessionStorage.getItem('selectedLocationCode'),
        EmployeeId: sessionStorage.getItem("selectedUserCode"),
      }),
    })
      .then((data) => data.json())
      .then((val) => setLeaveDrop(val));
  }, []);

  const filterOptionLeaves = [
  { value: "All", label: "All" },
  ...(Array.isArray(leaveDrop)
    ? leaveDrop.map((option) => ({
        value: option.LeaveId,
        label: option.LeaveId,
      }))
    : []),
];

  const handleLeaves = (SelectedLeave) => {
    setSelectedLeave(SelectedLeave);
    setLeaveType(SelectedLeave ? SelectedLeave.value : "");
  };

  const leaveColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approve"
              aria-label="Approve"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  true
                )
              }
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Reject"
              aria-label="Reject"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  false
                )
              }
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Employee ID",
      field: "EmployeeId",
      cellStyle: { textAlign: "center" },
      editable: false,
    },
    {
      headerName: "Employee Name",
      field: "EmployeeName",
      cellStyle: { textAlign: "center" },
      editable: false,
    },
    {
      headerName: "Leave Type",
      field: "LeaveType",
      cellStyle: { textAlign: "center" },
      editable: false,
    },
    {
      headerName: "From Date",
      field: "FromDate",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "To Date",
      field: "ToDate",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Leave Status",
      field: "LeaveStatus",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
  ];

  const handleSearchItem = async () => {
    const from = new Date(leaveFromDate);
    const to = new Date(leaveToDate);

    if (from > to) {
      toast.warning("From Date should not be greater than To Date");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${config.apiBaseUrl}/getEmployeeLeaveReport`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            company_code: sessionStorage.getItem("selectedCompanyCode"),
            Location_Code: sessionStorage.getItem('selectedLocationCode'),
            EmployeeId: searchEmpId,
            FromDate: leaveFromDate,
            ToDate: leaveToDate,
            LeaveStatus: "Pending",
            LeaveType: leaveType,
            ReportingManager: sessionStorage.getItem("selectedUserCode"),
          }),
        },
      );
      if (response.ok) {
        const searchData = await response.json();
        setLeaveRowData(searchData);
        console.log("data fetched successfully");
      } else if (response.status === 404) {
        setLeaveRowData([]);
        toast.warning("Data not found");
        console.log("Data not found");
      } else {
        const errorResponse = await response.json();
        console.error(errorResponse.message);
        toast.warning(errorResponse.message, {});
      }
    } catch (error) {
      console.error("Error fetching search data:", error);
    } finally {
      setLoading(false);
    }
  };

  const clearLeaveInputs = () => {
    setLeaveFromDate("");
    setLeaveToDate("");
    setLeaveType("");
    setSelectedLeave("");
  };

  const handleLeaveReload = () => {
    clearLeaveInputs([]);
    setLeaveRowData([]);
  };

  const transformRowLeaveData = (data) => {
    return data.map((row) => {
      return {
        "Employee ID": row.EmployeeId || "",
        "Employee Name": row.EmployeeName || "",
        "Leave Type": row.LeaveType || "",
        "From Date": row.FromDate || "",
        "To Date": row.ToDate || "",
        "Leave Status": row.LeaveStatus || "",
      };
    });
  };

  const handleExportToExcelLeave = () => {
    if (!leaveRowData || leaveRowData.length === 0) {
      toast.warning("There is no data to export.");
      return;
    }

    const screenName = "Leave Requests Search Report";
    const company = sessionStorage.getItem("selectedCompanyName") || "";

    const titleBg = getCSSVariable("--but").replace("#", "");
    const tableHeaderBg = getCSSVariable("--ag-header").replace("#", "");
    const fontColor = getCSSVariable("--font-color").replace("#", "");
    const altRowBg = getCSSVariable("--ag-row").replace("#", "");

    const headerData = [
      [screenName],
      company ? [`Company Name: ${company}`] : [],
      [],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(headerData);

    const transformedData = transformRowLeaveData(leaveRowData);

    XLSX.utils.sheet_add_json(worksheet, transformedData, {
      origin: `A${headerData.length + 1}`,
    });

    const range = XLSX.utils.decode_range(worksheet["!ref"]);
    const headerRowIndex = headerData.length;

    worksheet["A1"].s = {
      font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: titleBg } },
      alignment: { horizontal: "center", vertical: "center" },
    };

    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: Object.keys(transformedData[0]).length - 1 },
      },
    ];

    const totalColumns = Object.keys(transformedData[0]).length;

    for (let C = 0; C < totalColumns; C++) {
      const cell =
        worksheet[XLSX.utils.encode_cell({ r: headerRowIndex, c: C })];

      if (!cell) continue;

      cell.s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: tableHeaderBg } },
        alignment: { horizontal: "center" },
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
      };
    }

    for (let R = headerRowIndex + 1; R <= range.e.r; R++) {
      for (let C = 0; C < totalColumns; C++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];

        if (!cell) continue;

        cell.s = {
          font: { color: { rgb: fontColor } },
          fill: R % 2 === 0 ? { fgColor: { rgb: altRowBg } } : undefined,
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };
      }
    }

    worksheet["!cols"] = Array(totalColumns).fill({ wch: 22 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leave Requests");

    XLSX.writeFile(workbook, "Leave_Requests_Search_Report.xlsx");
  };

  //Academic Report Screen Input Field
  // Academic States
  const [academicRowData, setAcademicRowData] = useState([]);
  const [loadingAcademic, setLoadingAcademic] = useState(false);
  const [academicInfoId, setAcademicInfoId] = useState("");
  const [academicColumn, setAcademicColumn] = useState("");
  const [academicFromDate, setAcademicFromDate] = useState("");
  const [academicToDate, setAcademicToDate] = useState("");

  const [selectedEmpIdacademicSc, setSelectedEmpIdacademicSc] = useState("");
  const [isSelectedEmpIdacademicSc, setIsSelectedEmpIdacademicSc] = useState(false);
  const [empIdacademicSc, setEmpIdacademicSc] = useState("");
  const [empIdDropacademicSc, setEmpIdDropacademicSc] = useState([]);

    const handleChangeEmpIdacademicSc = (selectedEmpIdacademicSc) => {
    setSelectedEmpIdacademicSc(selectedEmpIdacademicSc);
    setEmpIdacademicSc(selectedEmpIdacademicSc ? selectedEmpIdacademicSc.value : "");
  };

  const filteredOptionEmpIdacademicSc = Array.isArray(empIdDropacademicSc)
    ? empIdDropacademicSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

      useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdDropacademicSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // useEffect(() => {
  //   if (requestType === "Academic") {
  //     fetchAcademicData();
  //   }
  // }, [requestType]);

  const fetchAcademicData = async () => {
    try {
      setLoadingAcademic(true);

      const response = await fetch(
        `${config.apiBaseUrl}/GetAcademicRequestDetails`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // body: JSON.stringify({
          //   company_code: sessionStorage.getItem("selectedCompanyCode"),
          //   Location_Code
          // }),
          body: JSON.stringify({
            company_code: sessionStorage.getItem("selectedCompanyCode"),
            Info_request_id: mode === "item" ? Number(searchId) || 0 : 0,
            EmployeeId: mode === "item" ? searchEmpId : "",
            column_name: "",
            from_date: null,
            to_date: null,
            Location_Code,
          }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        setAcademicRowData(data);
      } else if (response.status === 404) {
        setAcademicRowData([]);
        toast.warning("No Academic Requests Found");
      }
    } catch (error) {
      console.error("Error fetching academic data:", error);
    } finally {
      setLoadingAcademic(false);
    }
  };

  const handleAcademicApproval = async (row, isApproved) => {
  const status = isApproved ? "Approved" : "Rejected";
  const actionText = isApproved ? "approve" : "reject";
  const cancelActionText = isApproved ? "approval" : "rejection";

  showConfirmationToast(
    `Are you sure you want to ${actionText} this Academic request?`,
    async () => {
      try {
        const response = await fetch(
          `${config.apiBaseUrl}/ApproveAcademicRequest`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              approvalData: [
                {
                  detail_id: row.detail_id,
                  info_request_id: row.info_request_id,
                  company_code: row.company_code,
                  EmployeeId: row.EmployeeId,
                  request_status: status,
                  created_by: sessionStorage.getItem("selectedUserCode"),
                  modified_by: sessionStorage.getItem("selectedUserCode"),
                  Location_Code,
                },
              ],
            }),
          }
        );

        if (response.ok) {
          toast.success(`Academic Request ${status}`);
          fetchAcademicData();
        } else {
          const error = await response.json();
          toast.error(error.message || "Failed to process request");
        }
      } catch (error) {
        console.error("Approval Error:", error);
        toast.error("Something went wrong");
      }
    },
    () => {
      toast.info(`Academic request ${cancelActionText} cancelled.`);
    }
  );
};

  const handleAcademicSearch = async () => {
    try {
      setLoadingAcademic(true);

      const response = await fetch(`${config.apiBaseUrl}/GetAcademicRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Info_request_id: academicInfoId || 0,
          EmployeeId: empIdacademicSc,
          column_name: academicColumn,
          from_date: academicFromDate || null,
          to_date: academicToDate || null,
          Location_Code
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAcademicRowData(data);
      } else {
        setAcademicRowData([]);
        toast.warning("No data found");
      }

    } catch (error) {
      console.error(error);
    } finally {
      setLoadingAcademic(false);
    }
  };

  const handleAcademicReset = () => {
    setAcademicInfoId("");
    setEmpIdacademicSc("");
    setSelectedEmpIdacademicSc("");
    setAcademicColumn("");
    setAcademicFromDate("");
    setAcademicToDate("");
    fetchAcademicData(); // reload all
  };

  const academicColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() => handleAcademicApproval(row, true)}
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() => handleAcademicApproval(row, false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Employee ID",
      field: "EmployeeId",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Request ID",
      field: "info_request_id",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Field Name",
      field: "column_name",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Old Value",
      field: "old_value",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "New Value",
      field: "new_value",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Status",
      field: "request_status",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Created By",
      field: "created_by",
      cellStyle: { textAlign: "center" },
      hide: true,
    },
    {
      headerName: "Requested Date",
      field: "created_date",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Detail ID",
      field: "detail_id",
      hide: true,
      cellStyle: { textAlign: "center" },
    },
  ];

  //   const handleExportToExcelAcademic = () => {
  //   if (!academicRowData || academicRowData.length === 0) {
  //     toast.warning("There is no data to export.");
  //     return;
  //   }

  //   const screenName = "Academic Requests Search Report";
  //   const company = sessionStorage.getItem("selectedCompanyName") || "";

  //   // Get theme colors
  //   const titleBg = getCSSVariable("--but").replace("#", "");
  //   const tableHeaderBg = getCSSVariable("--ag-header").replace("#", "");
  //   const fontColor = getCSSVariable("--font-color").replace("#", "");
  //   const altRowBg = getCSSVariable("--ag-row").replace("#", "");

  //   // Header rows
  //   const headerData = [
  //     [screenName],
  //     company ? [`Company Name: ${company}`] : [],
  //     [],
  //   ];

  //   const worksheet = XLSX.utils.aoa_to_sheet(headerData);

  //   // Transform data for export
  //   const transformedData = academicRowData.map((row) => ({
  //     "Detail ID": row.detail_id || "",
  //     "Request ID": row.info_request_id || "",
  //     "Column Name": row.column_name || "",
  //     "Old Value": row.old_value || "",
  //     "New Value": row.new_value || "",
  //     "Request Status": row.request_status || "",
  //     "Employee ID": row.EmployeeId || "",
  //     "Company Code": row.company_code || "",
  //     "Created By": row.created_by || "",
  //     "Created Date": row.created_date || "",
  //   }));

  //   XLSX.utils.sheet_add_json(worksheet, transformedData, {
  //     origin: `A${headerData.length + 1}`,
  //   });

  //   const range = XLSX.utils.decode_range(worksheet["!ref"]);
  //   const headerRowIndex = headerData.length;

  //   // Style header
  //   worksheet["A1"].s = {
  //     font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
  //     fill: { fgColor: { rgb: titleBg } },
  //     alignment: { horizontal: "center", vertical: "center" },
  //   };

  //   worksheet["!merges"] = [
  //     {
  //       s: { r: 0, c: 0 },
  //       e: { r: 0, c: Object.keys(transformedData[0]).length - 1 },
  //     },
  //   ];

  //   const totalColumns = Object.keys(transformedData[0]).length;

  //   // Column header styling
  //   for (let C = 0; C < totalColumns; C++) {
  //     const cell = worksheet[XLSX.utils.encode_cell({ r: headerRowIndex, c: C })];
  //     if (!cell) continue;
  //     cell.s = {
  //       font: { bold: true, color: { rgb: "FFFFFF" } },
  //       fill: { fgColor: { rgb: tableHeaderBg } },
  //       alignment: { horizontal: "center" },
  //       border: {
  //         top: { style: "thin" },
  //         bottom: { style: "thin" },
  //         left: { style: "thin" },
  //         right: { style: "thin" },
  //       },
  //     };
  //   }

  //   // Row styling (alternate row color)
  //   for (let R = headerRowIndex + 1; R <= range.e.r; R++) {
  //     for (let C = 0; C < totalColumns; C++) {
  //       const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];
  //       if (!cell) continue;
  //       cell.s = {
  //         font: { color: { rgb: fontColor } },
  //         fill: R % 2 === 0 ? { fgColor: { rgb: altRowBg } } : undefined,
  //         border: {
  //           top: { style: "thin" },
  //           bottom: { style: "thin" },
  //           left: { style: "thin" },
  //           right: { style: "thin" },
  //         },
  //       };
  //     }
  //   }

  //   worksheet["!cols"] = Array(totalColumns).fill({ wch: 22 });

  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, "Academic Requests");

  //   XLSX.writeFile(workbook, "Academic_Requests_Search_Report.xlsx");
  // };


  //Employee Report Screen Input Field
  //Employee States
  const [personalRowData, setPersonalRowData] = useState([]);
  const [loadingPersonal, setLoadingPersonal] = useState(false);
  const [PersonalInfoId, setPersonalInfoId] = useState("");
  const [personalColumn, setPersonalColumn] = useState("");
  const [personalFromDate, setPersonalFromDate] = useState("");
  const [personalToDate, setPersonalToDate] = useState("");

  const [selectedEmpIdpersonalSc, setSelectedEmpIdpersonalSc] = useState("");
  const [isSelectedEmpIdpersonalSc, setIsSelectedEmpIdpersonalSc] = useState(false);
  const [empIdacpersonalSc, setEmpIdpersonalSc] = useState("");
  const [empIdDroppersonalSc, setEmpIdDroppersonalSc] = useState([]);

    const handleChangeEmpIdpersonalSc = (selectedEmpIdpersonalSc) => {
    setSelectedEmpIdpersonalSc(selectedEmpIdpersonalSc);
    setEmpIdpersonalSc(selectedEmpIdpersonalSc ? selectedEmpIdpersonalSc.value : "");
  };

  const filteredOptionEmpIdpersonalSc = Array.isArray(empIdDroppersonalSc)
    ? empIdDroppersonalSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

      useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdDroppersonalSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // useEffect(() => {
  //   if (requestType === "Employee") {
  //     fetchPersonalData();
  //   }
  // }, [requestType]);

  const fetchPersonalData = async () => {
    try {
      const response = await fetch(`${config.apiBaseUrl}/GetPersonalRequestDetails`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // body: JSON.stringify({
          //   company_code: sessionStorage.getItem("selectedCompanyCode"),
          //   column_name: "",
          //   Location_Code,
          //   from_date: null,
          //   to_date: null,
          // }),
          body: JSON.stringify({
            company_code: sessionStorage.getItem("selectedCompanyCode"),
            info_request_id: mode === "item" ? Number(searchId) || 0 : 0,
            EmployeeId: mode === "item" ? searchEmpId : "",
            column_name: "",
            Location_Code,
            from_date: null,
            to_date: null,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPersonalRowData(data);
      } else {
        setPersonalRowData([]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handlePersonalSearch = async () => {
    try {
      setLoadingPersonal(true);

      const response = await fetch(`${config.apiBaseUrl}/GetPersonalRequestDetails`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            company_code: sessionStorage.getItem("selectedCompanyCode"),
            info_request_id: PersonalInfoId || 0,
            EmployeeId: empIdacpersonalSc,
            Location_Code,
            column_name: personalColumn,
            from_date: personalFromDate || null,
            to_date: personalToDate || null,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPersonalRowData(data);
      } else {
        setPersonalRowData([]);
        toast.warning("No data found");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingPersonal(false);
    }
  };

  const handlePersonalApproval = async (row, isApproved) => {
  const status = isApproved ? "Approved" : "Rejected";
  const actionText = isApproved ? "approve" : "reject";
  const cancelActionText = isApproved ? "approval" : "rejection";

  showConfirmationToast(
    `Are you sure you want to ${actionText} this Personal request?`,
    async () => {
      try {
        const response = await fetch(
          `${config.apiBaseUrl}/ApprovePersonalRequest`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              approvalData: [
                {
                  detail_id: row.detail_id,
                  info_request_id: row.info_request_id,
                  company_code: row.company_code,
                  EmployeeId: row.EmployeeId,
                  request_status: status,
                  Location_Code,
                  created_by: sessionStorage.getItem("selectedUserCode"),
                  modified_by: sessionStorage.getItem("selectedUserCode"),
                },
              ],
            }),
          }
        );

        if (response.ok) {
          toast.success(`Personal Request ${status}`);
          fetchPersonalData(); // 🔁 reload
        } else {
          const error = await response.json();
          toast.error(error.message || "Failed to process request");
        }
      } catch (error) {
        console.error("Approval Error:", error);
        toast.error("Something went wrong");
      }
    },
    () => {
      toast.info(`Personal request ${cancelActionText} cancelled.`);
    }
  );
};

  const handlePersonalReset = () => {
    setPersonalInfoId("");
    setPersonalColumn("");
    setPersonalFromDate("");
    setSelectedEmpIdpersonalSc("");
    setEmpIdpersonalSc("");
    setPersonalToDate("");
    fetchPersonalData(); // 🔁 reload all
  };



  const personalColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() => handlePersonalApproval(row, true)}
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() => handlePersonalApproval(row, false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Employee ID",
      field: "EmployeeId",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Request ID",
      field: "info_request_id",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Field Name",
      field: "column_name",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Old Value",
      field: "old_value",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "New Value",
      field: "new_value",
      cellStyle: {
        textAlign: "center",
        color: "green",          // 🔥 highlight change
        fontWeight: "bold",
      },
    },
    {
      headerName: "Status",
      field: "request_status",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Created By",
      field: "created_by",
      cellStyle: { textAlign: "center" },
      hide: true,
    },
    {
      headerName: "Created Date",
      field: "created_date",
      cellStyle: { textAlign: "center" }
    },
    {
      headerName: "Detail ID",
      field: "detail_id",
      hide: true,
      cellStyle: { textAlign: "center" },
    },
  ];

  //family Report Screen Input Field
  //family States
  const [familyRowData, setFamilyRowData] = useState([]);
  const [familyInfoId, setFamilyInfoId] = useState("");
  const [familyEmpId, setFamilyEmpId] = useState("");
  const [familyColumn, setFamilyColumn] = useState("");
  const [familyFromDate, setFamilyFromDate] = useState("");
  const [familyToDate, setFamilyToDate] = useState("");

  const [loadingFamily, setLoadingFamily] = useState(false);

  const [selectedEmpIdfamilySc, setSelectedEmpIdfamilySc] = useState("");
  const [isSelectedEmpIdfamilySc, setIsSelectedEmpIdfamilySc] = useState(false);
  const [empIdacfamilySc, setEmpIdfamilySc] = useState("");
  const [empIdDropfamilySc, setEmpIdDropfamilySc] = useState([]);

    const handleChangeEmpIdfamilySc = (selectedEmpIdfamilySc) => {
    setSelectedEmpIdfamilySc(selectedEmpIdfamilySc);
    setEmpIdfamilySc(selectedEmpIdfamilySc ? selectedEmpIdfamilySc.value : "");
  };

  const filteredOptionEmpIdfamilySc = Array.isArray(empIdDropfamilySc)
    ? empIdDropfamilySc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

      useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdDropfamilySc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // useEffect(() => {
  //   if (requestType === "Family") {
  //     fetchFamilyData();
  //   }
  // }, [requestType]);

  const fetchFamilyData = async () => {
    try {
      setLoadingFamily(true);

      const response = await fetch(`${config.apiBaseUrl}/GetFamilyRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // body: JSON.stringify({
        //   company_code: sessionStorage.getItem("selectedCompanyCode"),
        //   Info_request_id: 0,
        //   Location_Code,
        //   EmployeeId: "",
        //   column_name: "",
        //   from_date: null,
        //   to_date: null,
        // }),
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Info_request_id: mode === "item" ? Number(searchId) || 0 : 0,
          Location_Code,
          EmployeeId: mode === "item" ? searchEmpId : "",
          column_name: "",
          from_date: null,
          to_date: null,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFamilyRowData(data);
      } else {
        setFamilyRowData([]);
      }
    } catch (error) {
      console.error("Error fetching Family Data:", error);
    } finally {
      setLoadingFamily(false);
    }
  };

  const handleFamilySearch = async () => {
    if (familyFromDate && familyToDate) {
      if (new Date(familyFromDate) > new Date(familyToDate)) {
        toast.warning("From Date should not be greater than To Date");
        return;
      }
    }

    try {
      setLoadingFamily(true);

      const response = await fetch(`${config.apiBaseUrl}/GetFamilyRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Info_request_id: familyInfoId || 0,
          EmployeeId: empIdacfamilySc,
          column_name: familyColumn,
          from_date: familyFromDate || null,
          to_date: familyToDate || null,
          Location_Code
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFamilyRowData(data);
      } else {
        setFamilyRowData([]);
        toast.warning("No data found");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingFamily(false);
    }
  };

  const handleFamilyReset = () => {
    setFamilyInfoId("");
    setEmpIdfamilySc("");
    setSelectedEmpIdfamilySc("");
    setFamilyColumn("");
    setFamilyFromDate("");
    setFamilyToDate("");
    fetchFamilyData();
  };

const handleFamilyApproval = async (row, isApproved) => {
  const status = isApproved ? "Approved" : "Rejected";
  const actionText = isApproved ? "approve" : "reject";
  const cancelActionText = isApproved ? "approval" : "rejection";

  showConfirmationToast(
    `Are you sure you want to ${actionText} this Family request?`,
    async () => {
      try {
        const response = await fetch(`${config.apiBaseUrl}/ApproveFamilyRequest`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            approvalData: [
              {
                detail_id: row.detail_id,
                info_request_id: row.info_request_id,
                company_code: row.company_code,
                EmployeeId: row.EmployeeId,
                Location_Code,
                request_status: status,
                created_by: sessionStorage.getItem("selectedUserCode"),
                modified_by: sessionStorage.getItem("selectedUserCode"),
              },
            ],
          }),
        });

        if (response.ok) {
          toast.success(`Family Request ${status}`);
          fetchFamilyData();
        } else {
          const err = await response.json();
          toast.error(err.message || "Failed");
        }
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong");
      }
    },
    () => {
      toast.info(`Family request ${cancelActionText} cancelled.`);
    }
  );
};

  const familyColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() => handleFamilyApproval(row, true)}
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() => handleFamilyApproval(row, false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Employee ID",
      field: "EmployeeId",
      cellStyle: { textAlign: "center" }
    },
    {
      headerName: "Request ID",
      field: "info_request_id",
      cellStyle: { textAlign: "center" }
    },
    {
      headerName: "Field Name",
      field: "column_name",
      cellStyle: { textAlign: "center" }
    },

    {
      headerName: "Old Value",
      field: "old_value",
      cellStyle: { textAlign: "center" },
    },

    {
      headerName: "New Value",
      field: "new_value",
      cellStyle: { textAlign: "center" },
    },

    {
      headerName: "Status",
      field: "request_status",
      cellStyle: { textAlign: "center" }
    },
    {
      headerName: "Created By",
      field: "created_by",
      cellStyle: { textAlign: "center" },
      hide: true,
    },
    {
      headerName: "Created Date",
      field: "created_date",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Detail ID",
      field: "detail_id",
      hide: true
    },
  ];

  //Assets Report Screen Input Field
  // Asset States
  const [assetRowData, setAssetRowData] = useState([]);
  const [assetInfoId, setAssetInfoId] = useState("");
  const [assetFieldName, setAssetFieldName] = useState("");
  const [assetFromDate, setAssetFromDate] = useState("");
  const [assetToDate, setAssetToDate] = useState("");
  const [loadingAsset, setLoadingAsset] = useState(false);

  const [selectedEmpIdassetSc, setSelectedEmpIdassetSc] = useState("");
  const [isSelectedEmpIdassetSc, setIsSelectedEmpIdassetSc] = useState(false);
  const [empIdacassetSc, setEmpIdassetSc] = useState("");
  const [empIdDropassetSc, setEmpIdDropassetSc] = useState([]);

    const handleChangeEmpIdassetSc = (selectedEmpIdassetSc) => {
    setSelectedEmpIdassetSc(selectedEmpIdassetSc);
    setEmpIdassetSc(selectedEmpIdassetSc ? selectedEmpIdassetSc.value : "");
  };

  const filteredOptionEmpIdassetSc = Array.isArray(empIdDropassetSc)
    ? empIdDropassetSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

      useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdDropassetSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // useEffect(() => {
  //   if (requestType === "Asset") {
  //     fetchAssetData();
  //   }
  // }, [requestType]);

  const fetchAssetData = async () => {
    try {
      setLoadingAsset(true);

      const response = await fetch(`${config.apiBaseUrl}/GetAssetRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // body: JSON.stringify({
        //   company_code: sessionStorage.getItem("selectedCompanyCode"),
        //   Location_Code,
        //   Info_request_id: 0,
        // }),
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Location_Code,
          Info_request_id: mode === "item" ? Number(searchId) || 0 : 0,
          EmployeeId: mode === "item" ? searchEmpId : "",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAssetRowData(data);
      } else {
        setAssetRowData([]);
      }
    } catch (error) {
      console.error("Error fetching Asset Data:", error);
    } finally {
      setLoadingAsset(false);
    }
  };

  const handleAssetSearch = async () => {
    if (assetFromDate && assetToDate) {
      if (new Date(assetFromDate) > new Date(assetToDate)) {
        toast.warning("From Date should not be greater than To Date");
        return;
      }
    }

    try {
      setLoadingAsset(true);

      const response = await fetch(`${config.apiBaseUrl}/GetAssetRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Info_request_id: assetInfoId,
          Location_Code,
          EmployeeId: empIdacassetSc,
          FieldName: assetFieldName,
          FromDate: assetFromDate,
          ToDate: assetToDate,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAssetRowData(data);
      } else {
        setAssetRowData([]);
        toast.warning("No data found");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingAsset(false);
    }
  };

  const handleAssetReset = () => {
    setAssetInfoId("");
    setEmpIdassetSc("");
    setSelectedEmpIdassetSc("");
    setAssetFieldName("");
    setAssetFromDate("");
    setAssetToDate("");
    fetchAssetData();
  };

  const handleAssetApproval = async (row, isApproved) => {
  const status = isApproved ? "Approved" : "Rejected";
  const actionText = isApproved ? "approve" : "reject";
  const cancelActionText = isApproved ? "approval" : "rejection";

  showConfirmationToast(
    `Are you sure you want to ${actionText} this Asset request?`,
    async () => {
      try {
        const response = await fetch(`${config.apiBaseUrl}/ApproveAssetRequest`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            approvalData: [
              {
                DetailID: row.DetailID,
                info_request_id: row.info_request_id,
                company_code: row.company_code,
                EmployeeID: row.EmployeeID,
                request_status: status,
                AssetID: row.AssetID,
                Location_Code,
                ExpectedReturnDate: row.ExpectedReturnDate,
                ActualReturnDate: row.ActualReturnDate,
                Remarks: row.Remarks,
                CreatedBy: sessionStorage.getItem("selectedUserCode"),
                ModifiedBy: sessionStorage.getItem("selectedUserCode"),
              },
            ],
          }),
        });

        if (response.ok) {
          toast.success(`Asset Request ${status}`);
          fetchAssetData();
        } else {
          const err = await response.json();
          toast.error(err.message || "Failed");
        }
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong");
      }
    },
    () => {
      toast.info(`Asset request ${cancelActionText} cancelled.`);
    }
  );
};

  const assetColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() => handleAssetApproval(row, true)}
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() => handleAssetApproval(row, false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    { headerName: "Detail ID", field: "DetailID", cellStyle: { textAlign: "center" } },
    { headerName: "Employee ID", field: "EmployeeID", cellStyle: { textAlign: "center" } },
    { headerName: "Request ID", field: "RequestID", cellStyle: { textAlign: "center" } },
    { headerName: "Field Name", field: "FieldName", cellStyle: { textAlign: "center" } },
    {
      headerName: "Old Value", field: "OldValue", cellStyle: { textAlign: "center" },
      // valueFormatter: (params) => {
      //   const value = params.value;
      //   if (value && !isNaN(Date.parse(value))) {
      //     return formatDate(value);
      //   }
      //   return value;
      // },
    },
    {
      headerName: "New Value", field: "NewValue", cellStyle: { textAlign: "center" },
      // valueFormatter: (params) => {
      //   const value = params.value;
      //   if (value && !isNaN(Date.parse(value))) {
      //     return formatDate(value);
      //   }
      //   return value;
      // },
    },
    { headerName: "Status", field: "request_status", cellStyle: { textAlign: "center" } },
    { headerName: "Created By", field: "CreatedBy", cellStyle: { textAlign: "center" } },
    { headerName: "Created Date", field: "CreatedDate", },
  ];


  //document Report Screen Input Field
  const [documentRowData, setDocumentRowData] = useState([]);

  const [docInfoId, setDocInfoId] = useState("");
  const [docColumn, setDocColumn] = useState("");
  const [docFromDate, setDocFromDate] = useState("");
  const [docToDate, setDocToDate] = useState("");

  const [loadingDocument, setLoadingDocument] = useState(false);

  const [selectedEmpIddocSc, setSelectedEmpIddocSc] = useState("");
  const [isSelectedEmpIddocSc, setIsSelectedEmpIddocSc] = useState(false);
  const [empIdacdocSc, setEmpIddocSc] = useState("");
  const [empIdDropdocSc, setEmpIdDropdocSc] = useState([]);

    const handleChangeEmpIddocSc = (selectedEmpIddocSc) => {
    setSelectedEmpIddocSc(selectedEmpIddocSc);
    setEmpIddocSc(selectedEmpIddocSc ? selectedEmpIddocSc.value : "");
  };

  const filteredOptionEmpIddocSc = Array.isArray(empIdDropdocSc)
    ? empIdDropdocSc.map((option) => ({
      value: option?.EmployeeId,
      label: `${option?.EmployeeId}-${option?.First_Name}`,
    }))
    : [];

      useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setEmpIdDropdocSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // useEffect(() => {
  //   if (requestType === "Document") {
  //     fetchDocumentData();
  //   }
  // }, [requestType]);

  const fetchDocumentData = async () => {
    try {
      setLoadingDocument(true);

      const response = await fetch(`${config.apiBaseUrl}/GetDocumentsRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // body: JSON.stringify({
        //   company_code: sessionStorage.getItem("selectedCompanyCode"),
        //   Info_request_id: 0,
        //   EmployeeId: "",
        //   column_name: "",
        //   from_date: null,
        //   to_date: null,
        //   Location_Code
        // }),
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Info_request_id: mode === "item" ? Number(searchId) || 0 : 0,
          EmployeeId: mode === "item" ? searchEmpId : "",
          column_name: "",
          from_date: null,
          to_date: null,
          Location_Code,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setDocumentRowData(data);
      } else {
        setDocumentRowData([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingDocument(false);
    }
  };

  const handleDocumentSearch = async () => {
    try {
      setLoadingDocument(true);

      const response = await fetch(`${config.apiBaseUrl}/GetDocumentsRequestDetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          Info_request_id: docInfoId || 0,
          EmployeeId: empIdacdocSc,
          column_name: docColumn,
          from_date: docFromDate || null,
          to_date: docToDate || null,
          Location_Code
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setDocumentRowData(data);
      } else {
        setDocumentRowData([]);
        toast.warning("No data found");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingDocument(false);
    }
  };

  const handleDocumentReset = () => {
    setDocInfoId("");
    setEmpIddocSc("");
    setSelectedEmpIddocSc("");
    setDocColumn("");
    setDocFromDate("");
    setDocToDate("");

    fetchDocumentData();
  };

  const handleDocumentApproval = async (row, isApproved) => {
  const status = isApproved ? "Approved" : "Rejected";
  const actionText = isApproved ? "approve" : "reject";
  const cancelActionText = isApproved ? "approval" : "rejection";

  showConfirmationToast(
    `Are you sure you want to ${actionText} this Document request?`,
    async () => {
      try {
        const response = await fetch(
          `${config.apiBaseUrl}/ApproveDocumentRequest`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              approvalData: [
                {
                  detail_id: row.detail_id,
                  info_request_id: row.info_request_id,
                  company_code: row.company_code,
                  EmployeeId: row.EmployeeId,
                  request_status: status,
                  Location_Code,
                  created_by: sessionStorage.getItem("selectedUserCode"),
                  modified_by: sessionStorage.getItem("selectedUserCode"),
                },
              ],
            }),
          }
        );

        if (response.ok) {
          toast.success(`Document Request ${status}`);
          fetchDocumentData();
        } else {
          const error = await response.json();
          toast.error(error.message || "Failed");
        }
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong");
      }
    },
    () => {
      toast.info(`Document request ${cancelActionText} cancelled.`);
    }
  );
};

  const documentColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() => handleDocumentApproval(row, true)}
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() => handleDocumentApproval(row, false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Employee ID",
      field: "EmployeeId",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Request ID",
      field: "info_request_id",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Field Name",
      field: "column_name",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Old Value",
      field: "old_value",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "New Value",
      field: "new_value",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Status",
      field: "request_status",
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Created By",
      field: "created_by",
      cellStyle: { textAlign: "center" },
      hide: true,
    },
    {
      headerName: "Created Date",
      field: "created_date",
      cellStyle: { textAlign: "center" },
    },
  ];

  //Comp Off Report Screen
  const [compOffRowData, setCompOffRowData] = useState([]);
  const [holidayFromDate, setHolidayFromDate] = useState("");
  const [holidayToDate, setHolidayToDate] = useState("");
  const [holidayName, setHolidayName] = useState("");

  const compOffColDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  true
                )
              }
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  false
                )
              }
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Employee ID",
      field: "EmployeeId",
      cellStyle: { textAlign: "center" },
      editable: false,
    },
    {
      headerName: "Employee Name",
      field: "EmployeeName",
      cellStyle: { textAlign: "center" },
      editable: false,
    },
    {
      headerName: "Holiday Date",
      field: "HolidayDate",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Holiday Name",
      field: "HolidayName",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "From Date",
      field: "LeaveFromDate",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "To Date",
      field: "LeaveToDate",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Status",
      field: "Status",
      editable: false,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "Keyfield",
      field: "Keyfield",
      hide: true,
      editable: false,
      cellStyle: { textAlign: "center" },
    },
  ];

  const defaultColDef = {
    resizable: true,
  };

  const handleCompOffSearch = async () => {
    const from = new Date(holidayFromDate);
    const to = new Date(holidayToDate);

    if (from > to) {
      toast.warning("From Date should not be greater than To Date");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${config.apiBaseUrl}/compOffRequestReport`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          CompanyCode: sessionStorage.getItem('selectedCompanyCode'),
          Location_Code: sessionStorage.getItem('selectedLocationCode'),
          EmployeeId: searchEmpId,
          FromDate: holidayFromDate,
          ToDate: holidayToDate,
          Status: 'Pending',
          HolidayName: holidayName,
          RepManager: sessionStorage.getItem('selectedUserCode')
        })
      });
      if (response.ok) {
        const searchData = await response.json();
        setCompOffRowData(searchData);
        console.log("data fetched successfully")
      } else if (response.status === 404) {
        setCompOffRowData([]);
        toast.warning("Data not found")
        console.log("Data not found");
      } else {
        const errorResponse = await response.json();
        console.error(errorResponse.message);
        toast.warning(errorResponse.message, {
        })
      }
    } catch (error) {
      console.error("Error fetching search data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReloadSearch = () => {
    clearInputsSearch([])
    setLeaveRowData([])
  };
  const handleReloadShift = () => {
    setShiftRowData([])
    clearRequestInputsSearch([])
  };

  const clearInputsSearch = () => {
    setHolidayFromDate('');
    setHolidayToDate('');
    setHolidayName('');
  };

  //Shift Change Request Report
  const [shiftRowData, setShiftRowData] = useState([]);
  const [effectiveFromDate, setEffectiveFromDate] = useState("");
  const [effectiveToDate, setEffectiveToDate] = useState("");
  const [curShiftDropSc, setCurShiftDropSc] = useState([]);
  const [reqShiftDropSc, setReqShiftDropSc] = useState([]);
  const [empStatusDropSc, setEmpStatusDropSc] = useState([]);
  const [manStatusDropSc, setManStatusDropSc] = useState([]);
  const [curShiftSc, setCurShiftSc] = useState("");
  const [reqShiftSc, setReqShiftSc] = useState("");
  const [empStatusSc, setEmpStatusSc] = useState("");
  const [manStatusSc, setManStatusSc] = useState("");
  const [selectedCurShiftSc, setSelectedCurShiftSc] = useState("");
  const [selectedReqShiftSc, setSelectedReqShiftSc] = useState("");
  const [selectedEmpStatusSc, setSelectedEmpStatusSc] = useState("");
  const [selectedManStatusSc, setSelectedManStatusSc] = useState("");
  const [isSelectedCurShiftSc, setIsSelectedCurShiftSc] = useState(false);
  const [isSelectedReqShiftSc, setIsSelectedReqShiftSc] = useState(false);
  const [isSelectedEmpStatusSc, setIsSelectedEmpStatusSc] = useState(false);
  const [isSelectedManStatusSc, setIsSelectedManStatusSc] = useState(false);
  const [employeeIdDropGrid, setEmployeeIdDropGrid] = useState([]);
  const [employeeIdDropGridAG, setEmployeeIdDropGridAG] = useState([]);
  const [shiftIdDropGrid, setShiftIdDropGrid] = useState([]);
  const [departmentDrop, setDepartmentDrop] = useState([]);
  const [shiftPatternIdDropGrid, setShiftPatternIdDropGrid] = useState([]);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((response) => response.json())
      .then((data) => {
        const employeeIdOption = data.map((option) => ({
          value: option.EmployeeId,
          label: `${option.EmployeeId} - ${option.First_Name}`,
        }));
        setEmployeeIdDropGrid(employeeIdOption);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getEmployeeId`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((response) => response.json())
      .then((data) => {
        const employeeIdOption = data.map((option) => ({
          value: option.EmployeeId,
          label: `${option.EmployeeId} - ${option.First_Name}`,
        }));
        setEmployeeIdDropGridAG(employeeIdOption);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/getDepartment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code }),
    })
      .then((response) => response.json())
      .then((data) => {
        const deptOptions = data.map((option) => ({
          value: option.dept_id,
          label: `${option.dept_id} - ${option.dept_name}`,
        }));
        setDepartmentDrop(deptOptions);
      })
      // .then((val) => setDPTdrop(val))
      .catch((error) =>
        console.error("Error fetching department data:", error)
      );
  }, []);

  useEffect(() => {
    const Company_Code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/ShiftPatternMasterDropDown`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ Company_Code, Location_Code }),
    })
      .then((response) => response.json())
      .then((data) => {
        const shiftPatternIdOption = data.map((option) => ({
          value: option.Pattern_Code,
          label: `${option.Pattern_Code} - ${option.Pattern_Name}`,
        }));
        setShiftPatternIdDropGrid(shiftPatternIdOption);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem('selectedCompanyCode');
    fetch(`${config.apiBaseUrl}/ShiftMasterDropDown`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ company_code, Location_Code })
    })
      .then((response) => response.json())
      .then((data) => {
        const shiftOption = data.map((option) => ({
          value: option.Shift_Code,
          label: `${option.Shift_Code} - ${option.Shift_Name}`,
        }));
        setShiftIdDropGrid(shiftOption);
      })
      .catch((error) => console.error('Error fetching data:', error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/ShiftMasterDropDown`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setCurShiftDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");

    fetch(`${config.apiBaseUrl}/ShiftMasterDropDown`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ company_code, Location_Code }),
    })
      .then((data) => data.json())
      .then((val) => setReqShiftDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    fetch(`${config.apiBaseUrl}/getLeaveStatus`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        company_code: sessionStorage.getItem("selectedCompanyCode"),
      }),
    })
      .then((data) => data.json())
      .then((val) => setEmpStatusDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    fetch(`${config.apiBaseUrl}/getLeaveStatus`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        company_code: sessionStorage.getItem("selectedCompanyCode"),
      }),
    })
      .then((data) => data.json())
      .then((val) => setManStatusDropSc(val))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const filteredOptionCurrentShift = [{ value: 'All', label: 'All' }, ...curShiftDropSc.map((option) => ({
    value: option.Shift_Code,
    label: `${option.Shift_Code} - ${option.Shift_Name}`,
  }))];

  const filteredOptionRequestShift = [{ value: 'All', label: 'All' }, ...reqShiftDropSc.map((option) => ({
    value: option.Shift_Code,
    label: `${option.Shift_Code} - ${option.Shift_Name}`,
  }))];

  const filterOptionEmployeeStatus = [{ value: 'All', label: 'All' }, ...empStatusDropSc.map((option) => ({
    value: option.attributedetails_name,
    label: option.attributedetails_name,
  }))];

  const filterOptionManagerStatus = [{ value: 'All', label: 'All' }, ...manStatusDropSc.map((option) => ({
    value: option.attributedetails_name,
    label: option.attributedetails_name,
  }))];

  const handleChangeCurShiftSc = (selectedCurShiftSc) => {
    setSelectedCurShiftSc(selectedCurShiftSc);
    setCurShiftSc(selectedCurShiftSc ? selectedCurShiftSc.value : '');
  };

  const handleChangeReqShiftSc = (selectedReqShiftSc) => {
    setSelectedReqShiftSc(selectedReqShiftSc);
    setReqShiftSc(selectedReqShiftSc ? selectedReqShiftSc.value : '');
  };

  const handleChangeEmpStatusSc = (selectedEmpStatusSc) => {
    setSelectedEmpStatusSc(selectedEmpStatusSc);
    setEmpStatusSc(selectedEmpStatusSc ? selectedEmpStatusSc.value : '');
  };

  const handleChangeManStatusSc = (selectedManStatusSc) => {
    setSelectedManStatusSc(selectedManStatusSc);
    setManStatusSc(selectedManStatusSc ? selectedManStatusSc.value : '');
  };

  const shiftColumnDefs = [
    {
      headerName: "Actions",
      field: "actions",
      width: 120,
      cellRenderer: (params) => {
        const row = params.data;

        return (
          <div className="grid-action-buttons">
            <button
              className="grid-approve-btn"
              title="Approved"
              aria-label="Approve"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  true
                )
              }
            >
              <i className="fa-solid fa-check"></i>
            </button>

            <button
              className="grid-reject-btn"
              title="Rejected"
              aria-label="Reject"
              onClick={() =>
                handleApproval(
                  requestType,
                  getRequestId(requestType, row),
                  row,
                  false
                )
              }
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      },
    },
    {
      headerName: "Request ID",
      field: "request_id",
      editable: false,
      hide: true
    },
    {
      headerName: "Date",
      field: "effective_date",
      editable: false,
    },
    {
      headerName: "Employee ID",
      field: "employee_id",
      editable: false,
      cellEditorParams: {
        values: employeeIdDropGridAG.map(d => d.value),
      },
      valueFormatter: (params) => {
        const dept = employeeIdDropGridAG.find(d => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Current Shift Code",
      field: "current_shift_id",
      editable: false,
      cellEditorParams: {
        values: shiftIdDropGrid.map(d => d.value),
      },
      valueFormatter: (params) => {
        const dept = shiftIdDropGrid.find(d => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Requested Shift Code",
      field: "requested_shift_id",
      editable: false,
      cellEditorParams: {
        values: shiftIdDropGrid.map(d => d.value),
      },
      valueFormatter: (params) => {
        const dept = shiftIdDropGrid.find(d => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Swap Employe ID",
      field: "swap_employee_id",
      editable: false,
      cellEditorParams: {
        values: employeeIdDropGrid.map(d => d.value),
      },
      valueFormatter: (params) => {
        const dept = employeeIdDropGrid.find(d => d.value === params.value);
        return dept ? dept.label : params.value;
      },
    },
    {
      headerName: "Employee Approval Status",
      field: "is_swap_request",
      editable: false,
    },
    {
      headerName: "Priority",
      field: "priority",
      editable: false,
    },
    {
      headerName: "Reporting Manager",
      field: "RepManager",
      editable: false,
    },
    {
      headerName: "Manager Approval Status",
      field: "request_status",
      editable: false,
    },
  ];

  const handleShiftRequestSearch = async () => {
    const from = new Date(effectiveFromDate);
    const to = new Date(effectiveToDate);

    if (from > to) {
      toast.warning("From Date should not be greater than To Date");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${config.apiBaseUrl}/shiftChangeRequestReport`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          company_code: sessionStorage.getItem('selectedCompanyCode'),
          Location_Code: sessionStorage.getItem('selectedLocationCode'),
          employee_id: searchEmpId,
          RepManager: sessionStorage.getItem('selectedUserCode'),
          shift_from_date: effectiveFromDate,
          shift_to_date: effectiveToDate,
          current_shift_id: curShiftSc,
          requested_shift_id: reqShiftSc,
          is_swap_request: empStatusSc,
          request_status: 'Pending',
        })
      });
      if (response.ok) {
        const searchData = await response.json();
        setShiftRowData(searchData);
        console.log("data fetched successfully")
      } else if (response.status === 404) {
        setShiftRowData([]);
        toast.warning("Data not found")
        console.log("Data not found");
      } else {
        const errorResponse = await response.json();
        console.error(errorResponse.message);
        toast.warning(errorResponse.message, {
        })
      }
    } catch (error) {
      console.error("Error fetching search data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReloadSearch = () => {
    clearRequestInputsSearch([])
    setLeaveRowData([])
  };

  const clearRequestInputsSearch = () => {
    setEffectiveFromDate('');
    setEffectiveToDate('');
    setCurShiftSc('');
    setReqShiftSc('');
    setEmpStatusSc('');
    setManStatusSc('');
    setSelectedCurShiftSc('');
    setSelectedReqShiftSc('');
    setSelectedEmpStatusSc('');
    setSelectedManStatusSc('');
  };

  return (
    <div class="container-fluid Topnav-screen ">
      {loading && <LoadingScreen />}
      <ToastContainer
        position="top-right"
        className="toast-design"
        theme="colored"
      />
      <div className="shadow-lg p-1 bg-light rounded main-header-box">
        <div className="header-flex">
          <h1 className="page-title">Request Report</h1>
          <div className="action-wrapper">
            <div className="action-icon delete" onClick={goBack}>
              <span className="tooltip">Close</span>
              <i className="fa-solid fa-xmark"></i>
            </div>
          </div>
        </div>
      </div>

      <>
        {requestType === "Loan" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6 className="">Search Criteria:</h6>
            </div>

            <div className="row g-3">
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={15}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please enter the Loan Request ID"
                    autoComplete="off"
                    value={loanReqIdSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setLoanReqIdSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Loan Request ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdLoanSc ? "has-value" : ""} 
                  ${isSelectedEmpIdLoanSc ? "is-focused" : ""}`}
                  title="Please enter the Employee ID"
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdLoanSc(true)}
                    onBlur={() => setIsSelectedEmpIdLoanSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdLoanSc}
                    onChange={handleChangeEmpIdLoanSc}
                    options={filteredOptionEmpIdLoanSc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              {/* <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={15}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Request Number"
                    autoComplete="off"
                    value={ReqNoLoanSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setReqNoLoanSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Request Number
                  </label>
                </div>
              </div> */}

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedLoanTypeIdSc ? "has-value" : ""} 
                  ${isSelectedLoanTypeSc ? "is-focused" : ""}`}
                  title="Please enter the Loan Type ID"
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedLoanTypeSc(true)}
                    onBlur={() => setIsSelectedLoanTypeSc(false)}
                    isClearable
                    value={selectedLoanTypeIdSc}
                    onChange={handleChangeLoanTypeSc}
                    options={filteredOptionLoanTypeSc}
                  />
                  <label for="sname" className={`floating-label`}>
                    Loan Type ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={10}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Loan Amount From"
                    autoComplete="off"
                    value={loanAmountFromSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setLoanAmountFromSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Loan Amount From
                  </label>
                </div>
              </div>
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={10}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Loan Amount To"
                    autoComplete="off"
                    value={loanAmountToSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setLoanAmountToSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Loan Amount To
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={5}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Interest Rate From"
                    autoComplete="off"
                    value={interestRateLoanFromSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9.]/g, "");
                      setInterestRateLoanFromSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Interest Rate From
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={5}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Interest Rate To"
                    autoComplete="off"
                    value={interestRateLoanToSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9.]/g, "");
                      setInterestRateLoanToSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Interest Rate To
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={5}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Repayment Months From"
                    autoComplete="off"
                    value={repayMonthLoanFromSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setRepayMonthLoanFromSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Repayment Months From
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={5}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Repayment Months To"
                    autoComplete="off"
                    value={repayMonthLoanToSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setRepayMonthLoanToSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Repayment Months To
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={10}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Monthly Installment From"
                    autoComplete="off"
                    value={monthlyInstallmentLoanFromSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setMonthlyInstallmentLoanFromSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Monthly Installment From
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={10}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Monthly Installment To"
                    autoComplete="off"
                    value={monthlyInstallmentLoanToSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setMonthlyInstallmentLoanToSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Monthly Installment To
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedCurrencyLoanSc ? "has-value" : ""} 
                  ${isSelectedCurrencyLoanSc ? "is-focused" : ""}`}
                  title="Please select the Salary Currency"
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedCurrencyLoanSc(true)}
                    onBlur={() => setIsSelectedCurrencyLoanSc(false)}
                    isClearable
                    value={selectedCurrencyLoanSc}
                    onChange={handleChangeCurrencyLoanSc}
                    options={filteredOptionCurrencyLoanSc}
                  />
                  <label for="sname" className={`floating-label`}>
                    Currency Code
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    required
                    title="Please Enter the Purpose"
                    autoComplete="off"
                    value={purposeLoanSc}
                    maxLength={100}
                    onChange={(e) => setPurposeLoanSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Purpose
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={2}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Repayment Date From"
                    autoComplete="off"
                    value={repaymentDateLoanFromSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");

                      if (value === "") {
                        setRepaymentDateLoanFromSc("");
                        return;
                      }

                      const num = parseInt(value, 10);

                      if (num === 0 || num > 31) {
                        toast.warning("Please enter a date between 1 and 31");
                        return;
                      }

                      setRepaymentDateLoanFromSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Repayment Date From
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={2}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Repayment Date To"
                    autoComplete="off"
                    value={repaymentDateLoanToSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");

                      if (value === "") {
                        setRepaymentDateLoanToSc("");
                        return;
                      }

                      const num = parseInt(value, 10);

                      if (num === 0 || num > 31) {
                        toast.warning("Please enter a date between 1 and 31");
                        return;
                      }

                      setRepaymentDateLoanToSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Repayment Date To
                  </label>
                </div>
              </div>

              {/* Search + Reload Buttons */}
              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handLoanSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={reloadGridLoanData}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>

                  {/* <div className="icon-btn excel" onClick={handleExportToExcelLoan}>
                    <span className="tooltip">Excel</span>
                    <i className="fa-solid fa-file-excel"></i>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        )}

        {requestType === "Loan" && (
          <div
            className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box"
            style={{ width: "100%" }}
          >
            <div class="ag-theme-alpine" style={{ height: 455, width: "100%" }}>
              <AgGridReact
                columnDefs={columnLoanDefs}
                rowData={rowLoanData}
                pagination={true}
                paginationAutoPageSize={true}
                gridOptions={gridLoanOptions}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Visa" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6 className="">Search Criteria:</h6>
            </div>
            <div className="row g-3">
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={15}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={visaRequestIdSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setVisaRequestIdSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Visa Request ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdVisaSc ? "has-value" : ""} 
                  ${isSelectedEmpIdVisaSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdVisaSc(true)}
                    onBlur={() => setIsSelectedEmpIdVisaSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdVisaSc}
                    onChange={handleChangeEmpIdVisaSc}
                    options={filteredOptionEmpIdVisaSc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={15}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={passportIdVisaSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setPassportIdVisaSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Passport ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedCountryIdVisaSc ? "has-value" : ""} 
                  ${isSelectedCountryIdVisaSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedCountryIdVisaSc(true)}
                    onBlur={() => setIsSelectedCountryIdVisaSc(false)}
                    isClearable
                    value={selectedCountryIdVisaSc}
                    onChange={handleChangeCountryIdVisaSc}
                    options={filteredOptionCountryIdVisaSc}
                  />
                  <label for="sname" className={`floating-label`}>
                    Country ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedVisaTypeSc ? "has-value" : ""} 
                  ${isSelectedVisaTypeSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedVisaTypeSc(true)}
                    onBlur={() => setIsSelectedVisaTypeSc(false)}
                    isClearable
                    value={selectedVisaTypeSc}
                    onChange={handleChangeVisaTypeSc}
                    options={filteredOptionVisaTypeSc}
                  />
                  <label for="sname" className={`floating-label`}>
                    Visa Type ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={purposeVisaSc}
                    maxLength={100}
                    onChange={(e) => setPurposeVisaSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Purpose
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="date"
                    placeholder=""
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={travelStartDateVisaSc}
                    onChange={(e) => setTravelStartDateVisaSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Travel Start Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="date"
                    placeholder=""
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={travelEndDateVisaSc}
                    onChange={(e) => setTravelEndDateVisaSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Travel End Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedReqStatusVisaSc ? "has-value" : ""} 
                  ${isSelectedReqStatusVisaSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedReqStatusVisaSc(true)}
                    onBlur={() => setIsSelectedReqStatusVisaSc(false)}
                    isClearable
                    value={selectedReqStatusVisaSc}
                    onChange={handleChangeReqStatusVisaSc}
                    options={filteredOptionReqStatusVisaSc}
                  />
                  <label for="sname" className={`floating-label`}>
                    Request Status
                  </label>
                </div>
              </div>

              {/* <div className="col-md-2">
                        <div className="inputGroup">
                            <input
                                id="fdate"
                                class="exp-input-field form-control"
                                type="text"
                                placeholder=""
                                maxLength={15}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                required title="Please Enter the Annual Bonus"
                                autoComplete="off"
                                value={reqNumberSc}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, "");
                                    setReqNumberSc(value);
                                }}
                            />
                            <label for="sname" className={`exp-form-labels`}>Request Number</label>
                        </div>
                    </div> */}

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedPriorityVisaSc ? "has-value" : ""} 
                  ${isSelectedPriorityVisaSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedPriorityVisaSc(true)}
                    onBlur={() => setIsSelectedPriorityVisaSc(false)}
                    isClearable
                    value={selectedPriorityVisaSc}
                    onChange={handleChangePriorityVisaSc}
                    options={filteredOptionPriorityVisaSc}
                  />
                  <label for="sname" className={`floating-label`}>
                    Priority Level
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={sponsorNameVisaSc}
                    maxLength={150}
                    onChange={(e) => setSponsorNameVisaSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Sponsor Name
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={6}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={estimatedCostVisaSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setEstimatedCostVisaSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Estimated Cost
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    required
                    title="Please Enter the Annual Bonus"
                    autoComplete="off"
                    value={remarksVisaSc}
                    maxLength={255}
                    onChange={(e) => setRemarksVisaSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Remarks
                  </label>
                </div>
              </div>

              {/* Search + Reload Buttons */}
              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleVisaSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={reloadGridVisaData}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>

                  {/* <div className="icon-btn excel" onClick={handleExportToExcelVisa}>
                    <span className="tooltip">Excel</span>
                    <i className="fa-solid fa-file-excel"></i>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        )}

        {requestType === "Visa" && (
          <div
            className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box"
            style={{ width: "100%" }}
          >
            <div class="ag-theme-alpine" style={{ height: 455, width: "100%" }}>
              <AgGridReact
                columnDefs={columnVisaDefs}
                rowData={rowVisaData}
                pagination={true}
                paginationAutoPageSize={true}
                gridOptions={gridVisaOptions}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Travel" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6 className="">Search Criteria:</h6>
            </div>
            <div className="row g-3">
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={15}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please enter the Travel Request ID"
                    autoComplete="off"
                    value={travelReqIdSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setTravelReqIdSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Travel Request ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdTravelSc ? "has-value" : ""} 
                  ${isSelectedEmpIdTravelSc ? "is-focused" : ""}`}
                  title="Please select the Employee ID"
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdTravelSc(true)}
                    onBlur={() => setIsSelectedEmpIdTravelSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdTravelSc}
                    onChange={handleChangeEmpIdTravel}
                    options={filteredOptionEmpIdTravel}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedDepTravelSc ? "has-value" : ""} 
                  ${isSelectedDepTravelSc ? "is-focused" : ""}`}
                  title="Please select the Department"
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedDepTravelSc(true)}
                    onBlur={() => setIsSelectedDepTravelSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedDepTravelSc}
                    onChange={handleChangeDepTravel}
                    options={filteredOptionDepTravel}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Department
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={20}
                    required
                    title="Please enter the Travel Type"
                    autoComplete="off"
                    value={travelTypeSc}
                    onChange={(e) => setTravelTypeSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Travel Type
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="number"
                    placeholder=""
                    maxLength={10}
                    required
                    title="Please enter the Destination Country ID"
                    autoComplete="off"
                    value={countryTravelSc}
                    onChange={(e) => setCountryTravelSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Destination Country ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="Text"
                    placeholder=""
                    maxLength={100}
                    required
                    title="Please enter the Destination City"
                    autoComplete="off"
                    value={destinationTravelSc}
                    onChange={(e) => setDestinationTravelSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Destination City
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    required
                    title="Please enter the Purpose of Travel"
                    autoComplete="off"
                    value={purposeTravelSc}
                    onChange={(e) => setPurposeTravelSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Purpose of Travel
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="date"
                    placeholder=""
                    required
                    title="Please select the Travel Start Date"
                    autoComplete="off"
                    value={travelStartDateSc}
                    onChange={(e) => setTravelStartDateSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Travel Start Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="date"
                    placeholder=""
                    required
                    title="Please select the Travel End Date"
                    autoComplete="off"
                    value={travelEndDateSc}
                    onChange={(e) => setTravelEndDateSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Travel End Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={50}
                    required
                    title="Please enter the Transport Mode"
                    autoComplete="off"
                    value={transportModeTravel}
                    onChange={(e) => setTransportModeTravel(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Transport Mode
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={1}
                    inputMode="numeric"
                    pattern="[0-1]"
                    required
                    title="Please enter the Accommodation Required (Only - 0 or 1)"
                    autoComplete="off"
                    value={accReqTravelSc}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^01]/g, "");
                      setAccReqTravelSc(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Accommodation Required
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    placeholder=""
                    maxLength={14}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    title="Please enter the Estimated Cost"
                    autoComplete="off"
                    value={estimatedCostTravel}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setEstimatedCostTravel(value);
                    }}
                  />
                  <label for="sname" className={`exp-form-labels `}>
                    Estimated Cost
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedCurrencyTravelSc ? "has-value" : ""} 
                  ${isSelectedCurrencyTravelSc ? "is-focused" : ""}`}
                  title="Please select the Currency Code"
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedCurrencyTravelSc(true)}
                    onBlur={() => setIsSelectedCurrencyTravelSc(false)}
                    isClearable
                    value={selectedCurrencyTravelSc}
                    onChange={handleChangeTravelCurrency}
                    options={filteredOptionCurrencyTravel}
                  />
                  <label for="sname" className={`floating-label`}>
                    Currency Code
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="fdate"
                    class="exp-input-field form-control"
                    type="text"
                    maxLength={255}
                    placeholder=""
                    required
                    title="Please enter the Remarks"
                    autoComplete="off"
                    value={remarksTravelSc}
                    onChange={(e) => setRemarksTravelSc(e.target.value)}
                  />
                  <label for="sname" className={`exp-form-labels`}>
                    Remarks
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedPriorityTravelSc ? "has-value" : ""} 
                  ${isSelectedPriorityTravelSc ? "is-focused" : ""}`}
                  title="Please select the Priority Level"
                >
                  <Select
                    id="country"
                    type="text"
                    classNamePrefix="react-select"
                    placeholder=""
                    onFocus={() => setIsSelectedPriorityTravelSc(true)}
                    onBlur={() => setIsSelectedPriorityTravelSc(false)}
                    isClearable
                    value={selectedPriorityTravelSc}
                    onChange={handleChangePriorityTravel}
                    options={filteredOptionPriorityTravel}
                  />
                  <label for="sname" className={`floating-label`}>
                    Priority Level
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedManagerTravelSc ? "has-value" : ""} 
                  ${isSelectedManagerTravelSc ? "is-focused" : ""}`}
                  title="Please select the Manager"
                >
                  <Select
                    id="LoanEligibleAmount"
                    type="text"
                    placeholder=" "
                    onFocus={() => setIsSelectedManagerTravelSc(true)}
                    onBlur={() => setIsSelectedManagerTravelSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    value={selectedManagerTravelSc}
                    options={filteredOptionManagerTravel}
                    onChange={handleChangeManagerTravel}
                    maxLength={18}
                  />
                  <label for="add1" className={`floating-label `}>
                    Manager
                  </label>
                </div>
              </div>

              {/* Search + Reload Buttons */}
              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleTravelSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={reloadGridTravelData}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>

                  {/* <div className="icon-btn excel" onClick={handleExportToExcelTravel}>
                    <span className="tooltip">Excel</span>
                    <i className="fa-solid fa-file-excel"></i>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        )}

        {requestType === "Travel" && (
          <div
            className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box"
            style={{ width: "100%" }}
          >
            <div class="ag-theme-alpine" style={{ height: 455, width: "100%" }}>
              <AgGridReact
                columnDefs={columnTravelDefs}
                rowData={rowTravelData}
                pagination={true}
                paginationAutoPageSize={true}
                gridOptions={gridOptions}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Leave" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6 className="">Search Criteria:</h6>
            </div>

            <div className="row g-3">
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={leaveFromDate}
                    placeholder=" "
                    autoComplete="off"
                    onChange={(e) => setLeaveFromDate(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearchItem()}
                  />
                  <label className="exp-form-labels">From Date</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={leaveToDate}
                    placeholder=" "
                    autoComplete="off"
                    onChange={(e) => setLeaveToDate(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearchItem()}
                  />
                  <label className="exp-form-labels">To Date</label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedLeave ? "has-value" : ""} 
                  ${isSearchLeave ? "is-focused" : ""}`}
                >
                  <Select
                    id="LeaveType"
                    value={selectedLeave}
                    onChange={handleLeaves}
                    options={filterOptionLeaves}
                    placeholder=" "
                    onFocus={() => setIsSearchLeave(true)}
                    onBlur={() => setIsSearchLeave(false)}
                    classNamePrefix="react-select"
                    isClearable
                    onKeyDown={(e) => e.key === "Enter" && handleSearchItem()}
                  />
                  <label className="floating-label">Leave Type</label>
                </div>
              </div>

              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleSearchItem}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleLeaveReload}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>

                  {/* <div className="icon-btn excel" onClick={handleExportToExcelLeave}>
                    <span className="tooltip">Excel</span>
                    <i className="fa-solid fa-file-excel"></i>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        )}

        {requestType === "Leave" && (
          <div
            className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box"
            style={{ width: "100%" }}
          >
            <div class="ag-theme-alpine" style={{ height: 455, width: "100%" }}>
              <AgGridReact
                rowData={leaveRowData}
                columnDefs={leaveColumnDefs}
                rowSelection="single"
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Academic" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">
              {/* Request ID */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="number"
                    className="exp-input-field form-control"
                    placeholder=""
                    value={academicInfoId}
                    onChange={(e) => setAcademicInfoId(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAcademicSearch()
                    }
                  />
                  <label className="exp-form-labels">Request ID</label>
                </div>
              </div>

              {/* Employee ID */}
               <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdacademicSc ? "has-value" : ""} 
                  ${isSelectedEmpIdacademicSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdacademicSc(true)}
                    onBlur={() => setIsSelectedEmpIdacademicSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdacademicSc}
                    onChange={handleChangeEmpIdacademicSc}
                    options={filteredOptionEmpIdacademicSc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              {/* Column Name */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="text"
                    className="exp-input-field form-control"
                    value={academicColumn}
                    onChange={(e) => setAcademicColumn(e.target.value)}
                    placeholder=""
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAcademicSearch()
                    }
                  />
                  <label className="exp-form-labels">Field Name</label>
                </div>
              </div>

              {/* From Date */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    placeholder=""
                    className="exp-input-field form-control"
                    value={academicFromDate}
                    onChange={(e) => setAcademicFromDate(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAcademicSearch()
                    }
                  />
                  <label className="exp-form-labels">From Date</label>
                </div>
              </div>

              {/* To Date */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    placeholder=""
                    className="exp-input-field form-control"
                    value={academicToDate}
                    onChange={(e) => setAcademicToDate(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAcademicSearch()
                    }
                  />
                  <label className="exp-form-labels">To Date</label>
                </div>
              </div>

              {/* Buttons */}
              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleAcademicSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleAcademicReset}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {requestType === "Academic" && (
          <div
            className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box"
            style={{ width: "100%" }}
          >
            <div
              className="ag-theme-alpine"
              style={{ height: 455, width: "100%" }}
            >
              <AgGridReact
                rowData={academicRowData}
                columnDefs={academicColumnDefs}
                rowSelection="single"
                animateRows={true}
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}{" "}
      </>

      <>
        {requestType === "Employee" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">

            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">

              {/* Request ID */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="number"
                    className="exp-input-field form-control"
                    placeholder=""
                    value={PersonalInfoId}
                    onChange={(e) => setPersonalInfoId(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handlePersonalSearch()
                    }
                  />
                  <label className="exp-form-labels">Request ID</label>
                </div>
              </div>

              {/* Employee ID */}
              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdpersonalSc ? "has-value" : ""} 
                  ${isSelectedEmpIdpersonalSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdpersonalSc(true)}
                    onBlur={() => setIsSelectedEmpIdpersonalSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdpersonalSc}
                    onChange={handleChangeEmpIdpersonalSc}
                    options={filteredOptionEmpIdpersonalSc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              {/* Column Name */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="text"
                    className="exp-input-field form-control"
                    value={personalColumn}
                    onChange={(e) => setPersonalColumn(e.target.value)}
                    placeholder=""
                    onKeyDown={(e) => e.key === "Enter" && handlePersonalSearch()}
                  />
                  <label className="exp-form-labels">Field Name</label>
                </div>
              </div>

              {/* From Date */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    placeholder=""
                    value={personalFromDate}
                    onChange={(e) => setPersonalFromDate(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePersonalSearch()}
                  />
                  <label className="exp-form-labels">From Date</label>
                </div>
              </div>

              {/* To Date */}
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    placeholder=""
                    value={personalToDate}
                    onChange={(e) => setPersonalToDate(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePersonalSearch()}
                  />
                  <label className="exp-form-labels">To Date</label>
                </div>
              </div>

              {/* Buttons */}
              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">

                  <div className="icon-btn search" onClick={handlePersonalSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handlePersonalReset}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>

                </div>
              </div>

            </div>
          </div>
        )}
        {requestType === "Employee" && (
          <div
            className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box"
            style={{ width: "100%" }}
          >
            <div
              className="ag-theme-alpine"
              style={{ height: 455, width: "100%" }}
            >
              <AgGridReact
                rowData={personalRowData}
                columnDefs={personalColumnDefs}
                rowSelection="single"
                animateRows={true}
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}{" "}
      </>

      <>
        {requestType === "Family" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">

            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="number"
                    placeholder=""
                    className="exp-input-field form-control"
                    value={familyInfoId}
                    onChange={(e) => setFamilyInfoId(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleFamilySearch()}
                  />
                  <label className="exp-form-labels">Request ID</label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdfamilySc ? "has-value" : ""} 
                  ${isSelectedEmpIdfamilySc ? "is-focused" : ""}`}
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdfamilySc(true)}
                    onBlur={() => setIsSelectedEmpIdfamilySc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdfamilySc}
                    onChange={handleChangeEmpIdfamilySc}
                    options={filteredOptionEmpIdfamilySc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="text"
                    placeholder=""
                    className="exp-input-field form-control"
                    value={familyColumn}
                    onChange={(e) => setFamilyColumn(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleFamilySearch()}
                  />
                  <label className="exp-form-labels">Field Name</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    placeholder=""
                    className="exp-input-field form-control"
                    value={familyFromDate}
                    onChange={(e) => setFamilyFromDate(e.target.value)}
                  />
                  <label className="exp-form-labels">From Date</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    placeholder=""
                    className="exp-input-field form-control"
                    value={familyToDate}
                    onChange={(e) => setFamilyToDate(e.target.value)}
                  />
                  <label className="exp-form-labels">To Date</label>
                </div>
              </div>

              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">

                  <div className="icon-btn search" onClick={handleFamilySearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleFamilyReset}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>

                </div>
              </div>

            </div>
          </div>
        )}

        {requestType === "Family" && (
          <div className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box">
            <div className="ag-theme-alpine" style={{ height: 455 }}>
              <AgGridReact
                rowData={familyRowData}
                columnDefs={familyColumnDefs}
                pagination={true}
                paginationAutoPageSize={true}
                defaultColDef={{
                  sortable: true,
                  filter: true,
                  resizable: true
                }}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Asset" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">

            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="number"
                    className="exp-input-field form-control"
                    value={assetInfoId}
                    placeholder=""
                    onChange={(e) => setAssetInfoId(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAssetSearch()}
                  />
                  <label className="exp-form-labels">Request ID</label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIdassetSc ? "has-value" : ""} 
                  ${isSelectedEmpIdassetSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIdassetSc(true)}
                    onBlur={() => setIsSelectedEmpIdassetSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIdassetSc}
                    onChange={handleChangeEmpIdassetSc}
                    options={filteredOptionEmpIdassetSc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="text"
                    className="exp-input-field form-control"
                    value={assetFieldName}
                    placeholder=""
                    onChange={(e) => setAssetFieldName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAssetSearch()}
                  />
                  <label className="exp-form-labels">Field Name</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={assetFromDate}
                    placeholder=""
                    onChange={(e) => setAssetFromDate(e.target.value)}
                  />
                  <label className="exp-form-labels">From Date</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={assetToDate}
                    placeholder=""
                    onChange={(e) => setAssetToDate(e.target.value)}
                  />
                  <label className="exp-form-labels">To Date</label>
                </div>
              </div>

              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleAssetSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleAssetReset}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {requestType === "Asset" && (
          <div className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box">
            <div className="ag-theme-alpine" style={{ height: 455 }}>
              <AgGridReact
                rowData={assetRowData}
                columnDefs={assetColumnDefs}
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Document" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="number"
                    className="exp-input-field form-control"
                    value={docInfoId}
                    placeholder=""
                    onChange={(e) => setDocInfoId(e.target.value)}
                  />
                  <label className="exp-form-labels">Request ID</label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedEmpIddocSc ? "has-value" : ""} 
                  ${isSelectedEmpIddocSc ? "is-focused" : ""}`}
                >
                  <Select
                    id="department"
                    placeholder=" "
                    onFocus={() => setIsSelectedEmpIddocSc(true)}
                    onBlur={() => setIsSelectedEmpIddocSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                    type="text"
                    value={selectedEmpIddocSc}
                    onChange={handleChangeEmpIddocSc}
                    options={filteredOptionEmpIddocSc}
                  />
                  <label htmlFor="selecteddpt" className={`floating-label`}>
                    Employee ID
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="text"
                    className="exp-input-field form-control"
                    value={docColumn}
                    placeholder=""
                    onChange={(e) => setDocColumn(e.target.value)}
                  />
                  <label className="exp-form-labels">Field Name</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={docFromDate}
                    placeholder=""
                    onChange={(e) => setDocFromDate(e.target.value)}
                  />
                  <label className="exp-form-labels">From Date</label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={docToDate}
                    placeholder=""
                    onChange={(e) => setDocToDate(e.target.value)}
                  />
                  <label className="exp-form-labels">To Date</label>
                </div>
              </div>

              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleDocumentSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleDocumentReset}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {requestType === "Document" && (
          <div className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box">
            <div className="ag-theme-alpine" style={{ height: 455 }}>
              <AgGridReact
                rowData={documentRowData}
                columnDefs={documentColumnDefs}
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Comp Off" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={holidayFromDate}
                    onChange={(e) => setHolidayFromDate(e.target.value)}
                    placeholder=" "
                    autoComplete="off"
                  />
                  <label className={`exp-form-labels`}>
                    Holiday From Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    value={holidayToDate}
                    onChange={(e) => setHolidayToDate(e.target.value)}
                    placeholder=" "
                    autoComplete="off"
                  />
                  <label className={`exp-form-labels`}>
                    Holiday To Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="text"
                    className="exp-input-field form-control"
                    value={holidayName}
                    onChange={(e) => setHolidayName(e.target.value)}
                    placeholder=" "
                    autoComplete="off"
                  />
                  <label className={`exp-form-labels`}>
                    Holiday Name
                  </label>
                </div>
              </div>

              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleCompOffSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleReloadSearch}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {requestType === "Comp Off" && (
          <div className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box">
            <div className="ag-theme-alpine" style={{ height: 455 }}>
              <AgGridReact
                rowData={compOffRowData}
                columnDefs={compOffColDefs}
                defaultColDef={defaultColDef}
                rowSelection="single"
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}
      </>

      <>
        {requestType === "Shift Change" && mode === "type" && (
          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="header-flex">
              <h6>Search Criteria:</h6>
            </div>

            <div className="row g-3">
              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    title="Please select the Holiday From Date"
                    value={effectiveFromDate}
                    onChange={(e) => setEffectiveFromDate(e.target.value)}
                    placeholder=" "
                    autoComplete="off"
                  />
                  <label className={`exp-form-labels`}>
                    From Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    type="date"
                    className="exp-input-field form-control"
                    title="Please select the Holiday To Date"
                    value={effectiveToDate}
                    onChange={(e) => setEffectiveToDate(e.target.value)}
                    placeholder=" "
                    autoComplete="off"
                  />
                  <label className={`exp-form-labels`}>
                    To Date
                  </label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedCurShiftSc ? "has-value" : ""} 
                  ${isSelectedCurShiftSc ? "is-focused" : ""}`}
                  title="Please select the Leave Status"
                >
                  <Select
                    id="Select_slots"
                    value={selectedCurShiftSc}
                    placeholder=" "
                    options={filteredOptionCurrentShift}
                    onChange={handleChangeCurShiftSc}
                    onFocus={() => setIsSelectedCurShiftSc(true)}
                    onBlur={() => setIsSelectedCurShiftSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                  />
                  <label className="floating-label">Current Shift Code</label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedReqShiftSc ? "has-value" : ""} 
                  ${isSelectedReqShiftSc ? "is-focused" : ""}`}
                  title="Please select the Leave Status"
                >
                  <Select
                    id="Select_slots"
                    value={selectedReqShiftSc}
                    placeholder=" "
                    options={filteredOptionRequestShift}
                    onChange={handleChangeReqShiftSc}
                    onFocus={() => setIsSelectedReqShiftSc(true)}
                    onBlur={() => setIsSelectedReqShiftSc(false)}
                    classNamePrefix="react-select"
                    isClearable
                  />
                  <label className="floating-label">Request Shift Code</label>
                </div>
              </div>

              <div className="col-md-2 d-flex justify-content-md-start justify-content-end align-items-center">
                <div className="search-btn-wrapper">
                  <div className="icon-btn search" onClick={handleShiftRequestSearch}>
                    <span className="tooltip">Search</span>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>

                  <div className="icon-btn reload" onClick={handleReloadShift}>
                    <span className="tooltip">Reload</span>
                    <i className="fa-solid fa-rotate-right"></i>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {requestType === "Shift Change" && (
          <div className="shadow-lg pt-3 pb-3 bg-light rounded mt-2 container-form-box">
            <div className="ag-theme-alpine" style={{ height: 455 }}>
              <AgGridReact
                rowData={shiftRowData}
                columnDefs={shiftColumnDefs}
                defaultColDef={defaultColDef}
                rowSelection="single"
                pagination={true}
                paginationAutoPageSize={true}
              />
            </div>
          </div>
        )}
      </>
    </div>
  );
}
export default RequestReport;