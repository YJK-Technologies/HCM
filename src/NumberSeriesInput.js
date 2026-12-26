// NumberSeriesInput.js 
import React, { useState, useEffect, useRef } from "react";
import "./input.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate, useLocation } from "react-router-dom";
import Select from 'react-select';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LoadingScreen from './Loading';
const config = require('./Apiconfig');

function NumberSeriesInput() {
  const [Screen_Type, setScreen_Type] = useState("");
  const [screentypedrop, setscreentypedrop] = useState([]);
  const [Start_Year, setStart_Year] = useState("");
  const [End_Year, setEnd_Year] = useState("");
  const [Start_No, setStart_No] = useState(1);
  const [Running_No, setRunning_No] = useState(0);
  const [End_No, setEnd_No] = useState(10000);
  const [comtext, secomtext] = useState("");
  const [selectedscreentype, setselectedscreentype] = useState('');
  const [statusdrop, setStatusdrop] = useState([]);
  const [booleandrop, setBooleandrop] = useState([]);
  const [billFormatDrop, setBillFormatDrop] = useState([]);
  const [codeGenerateDrop, setCodeGenerateDrop] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setselectedStatus] = useState('');
  const [selectedBoolean, setselectedBoolean] = useState('');
  const [selectedBillFormat, setSelectedBillFormat] = useState('');
  const [selectedCodeGenerate, setSelectedCodeGenerate] = useState('');
  const [status, setStatus] = useState("");
  const [number_prefix, setNumber_prefix] = useState("");
  const [billFormat, setBillFormat] = useState("");
  const [codeGenerate, setCodeGenerate] = useState("");
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const startyear = useRef(null);
  const screentype = useRef(null);
  const endyear = useRef(null);
  const strtno = useRef(null);
  const runno = useRef(null);
  const endno = useRef(null);
  const text = useRef(null);
  const Status = useRef(null);
  const numpre = useRef(null);
  const bill = useRef(null);
  const CodeGenerate = useRef(null);

  const [hasValueChanged, setHasValueChanged] = useState(false);
  const [isSelectedscreentype, setIsSelectedscreentype] = useState(false);
  const [isSelectedStatus, setIsSelectStatus] = useState(false);
  const [isSelectedBoolean, setIsSelectBoolean] = useState(false);
  const [isSelectedBillFormat, setIsSelectBillFormat] = useState(false);
  const [isSelectedCodeGenerate, setIsSelectCodeGenerate] = useState(false);

  const modified_by = sessionStorage.getItem("selectedUserCode");
  const company_code = sessionStorage.getItem('selectedCompanyCode');

  const location = useLocation();
  const locationState = location.state || {};
  const mode = locationState.mode || "create";
  const screenType = location.state?.Screen_Type;
  const startYear = location.state?.Start_Year;
  const endYear = location.state?.End_Year;

  useEffect(() => {
    if (!location.state) {
      clearInputFields();
    }
  }, []);

  useEffect(() => {
    if (mode === "update" && screenType && startYear && endYear) {
      fetchNumberSeriesData();
    }
  }, [mode, screenType, startYear, endYear]);

  const fetchNumberSeriesData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${config.apiBaseUrl}/getNumberSeriesData`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Screen_Type: screenType,
          Start_Year: startYear,
          End_Year: endYear,
          company_code
        }),
      });

      const data = await response.json();

      if (response.ok && data.length > 0) {
        const numberSeries = data[0];

        setStart_Year(numberSeries.Start_Year || "");
        setEnd_Year(numberSeries.End_Year || "");
        setStart_No(numberSeries.Start_No || "");
        setRunning_No(numberSeries.Running_No ?? "0");
        setEnd_No(numberSeries.End_No || "");
        secomtext(numberSeries.comtext || "");
        setScreen_Type(numberSeries.Screen_Type || "");
        setStatus(numberSeries.Status || "");
        setNumber_prefix(numberSeries.number_prefix || "");
        setBillFormat(numberSeries.bill_format || "");
        setCodeGenerate(numberSeries.code_generation || "");

        setselectedscreentype(numberSeries.Screen_Type ? {
          label: numberSeries.Screen_Type,
          value: numberSeries.Screen_Type,
        } : '');
        setselectedStatus(numberSeries.Status ? {
          label: numberSeries.Status,
          value: numberSeries.Status,
        } : '');
        setselectedBoolean(numberSeries.number_prefix ? {
          label: numberSeries.number_prefix,
          value: numberSeries.number_prefix,
        } : '');
        setSelectedBillFormat(numberSeries.bill_format ? {
          label: numberSeries.bill_format,
          value: numberSeries.bill_format,
        } : '');
        setSelectedCodeGenerate(numberSeries.code_generation ? {
          label: numberSeries.code_generation,
          value: numberSeries.code_generation,
        } : '');
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch number series details");
    } finally {
      setLoading(false);
    }
  };

  const clearInputFields = () => {
    setStart_Year("");
    setEnd_Year("");
    setStart_No("");
    setRunning_No("");
    setEnd_No("");
    setScreen_Type("");
    setStatus("");
    setNumber_prefix("");
    secomtext("");
    setBillFormat("");
    setCodeGenerate("");
    setselectedscreentype("");
    setselectedStatus("");
    setselectedBoolean("");
    setSelectedBillFormat("");
    setSelectedCodeGenerate("");
  };

  const handleUpdate = async () => {
    if (
      !Start_Year ||
      !End_Year ||
      !Start_No ||
      Running_No === "" ||
      !End_No ||
      !comtext ||
      !billFormat
    ) {
      setError(true);
      toast.warning("Missing Required Fields");
      return;
    }
    setError(false);
    setLoading(true);

    try {
      const response = await fetch(`${config.apiBaseUrl}/NumberSeriesUpdate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_code: sessionStorage.getItem('selectedCompanyCode'),
          Screen_Type: selectedscreentype.value,
          Start_Year,
          End_Year,
          Running_No,
          Start_No,
          End_No,
          text: comtext,
          number_prefix,
          Status: status,
          bill_format: billFormat,
          code_generation: codeGenerate,
          modified_by,
        }),
      });
      if (response.ok) {
        toast.success("Data Updated successfully", {
          onClose: () => setError(false)
        });
      } else {
        const errorResponse = await response.json();
        console.error(errorResponse.message);
        toast.warning(errorResponse.message);
      }
    } catch (error) {
      console.error("Error Update data:", error);
      toast.error('Error Updated data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const company_code = sessionStorage.getItem('selectedCompanyCode');
    fetch(`${config.apiBaseUrl}/screentype`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company_code })
    })
      .then((data) => data.json())
      .then((val) => setscreentypedrop(val));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem('selectedCompanyCode');
    fetch(`${config.apiBaseUrl}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company_code })
    })
      .then((data) => data.json())
      .then((val) => setStatusdrop(val))
      .catch((error) => console.error('Error fetching data:', error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem('selectedCompanyCode');
    fetch(`${config.apiBaseUrl}/getboolean`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company_code })
    })
      .then((data) => data.json())
      .then((val) => setBooleandrop(val))
      .catch((error) => console.error('Error fetching data:', error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem('selectedCompanyCode');
    fetch(`${config.apiBaseUrl}/getBillFormat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company_code })
    })
      .then((data) => data.json())
      .then((val) => setBillFormatDrop(val))
      .catch((error) => console.error('Error fetching bill format:', error));
  }, []);

  useEffect(() => {
    const company_code = sessionStorage.getItem('selectedCompanyCode');
    fetch(`${config.apiBaseUrl}/getCodeGenerate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company_code })
    })
      .then((data) => data.json())
      .then((val) => setCodeGenerateDrop(val))
      .catch((error) => console.error('Error fetching code generate:', error));
  }, []);

  const filteredOptionscreentype = Array.isArray(screentypedrop)
    ? screentypedrop.map((option) => ({
      value: option.attributedetails_name,
      label: option.attributedetails_name,
    }))
    : [];

  const filteredOptionStatus = Array.isArray(statusdrop)
    ? statusdrop.map((option) => ({
      value: option.attributedetails_name,
      label: option.attributedetails_name,
    }))
    : [];

  const filteredOptionBoolean = Array.isArray(booleandrop)
    ? booleandrop.map((option) => ({
      value: option.attributedetails_name,
      label: option.attributedetails_name,
    }))
    : [];

  const filteredOptionBillFormat = Array.isArray(billFormatDrop)
    ? billFormatDrop.map((option) => ({
      value: option.attributedetails_name,
      label: option.attributedetails_name,
    }))
    : [];

  const filteredOptionCodeGenerate = Array.isArray(codeGenerateDrop)
    ? codeGenerateDrop.map((option) => ({
      value: option.attributedetails_name,
      label: option.attributedetails_name,
    }))
    : [];

  useEffect(() => {
    if (mode === "create") {
      const today = new Date();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth();

      let financialYearStartDate, financialYearEndDate;
      if (currentMonth < 3) {
        financialYearStartDate = `${currentYear - 1}-04-01`;
        financialYearEndDate = `${currentYear}-03-31`;
      } else {
        financialYearStartDate = `${currentYear}-04-01`;
        financialYearEndDate = `${currentYear + 1}-03-31`;
      }

      setStart_Year(financialYearStartDate);
      setEnd_Year(financialYearEndDate);
    }
  }, [mode]);

  const handleChangescreentype = (selectedscreentype) => {
    setselectedscreentype(selectedscreentype);
    setScreen_Type(selectedscreentype ? selectedscreentype.value : '');
  };

  const handleChangeStatus = (selectedStatus) => {
    setselectedStatus(selectedStatus);
    setStatus(selectedStatus ? selectedStatus.value : '');
  };

  const handleChangeBoolean = (selectedBoolean) => {
    setselectedBoolean(selectedBoolean);
    setNumber_prefix(selectedBoolean ? selectedBoolean.value : '');
  };

  const handleChangeBillFormat = (selectedBillFormat) => {
    setSelectedBillFormat(selectedBillFormat);
    setBillFormat(selectedBillFormat ? selectedBillFormat.value : '');
  };

  const handleChangeCodeGenerate = (selectedCodeGenerate) => {
    setSelectedCodeGenerate(selectedCodeGenerate);
    setCodeGenerate(selectedCodeGenerate ? selectedCodeGenerate.value : '');
  };

  const handleInsert = async () => {
    if (!Screen_Type || !billFormat) {
      setError(true);
      toast.warning("Missing Required Fields");
      return;
    }
    setError(false);
    setLoading(true);

    try {
      const response = await fetch(`${config.apiBaseUrl}/addNumberseries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_code: sessionStorage.getItem('selectedCompanyCode'),
          Screen_Type,
          Start_Year,
          End_Year,
          Start_No,
          Running_No,
          End_No,
          comtext,
          number_prefix,
          status,
          bill_format: billFormat,
          code_generation: codeGenerate,
          created_by: sessionStorage.getItem('selectedUserCode')
        }),
      });
      if (response.ok) {
        toast.success("Data inserted successfully", {
          onClose: () => {
            clearInputFields();
            setError(false);
          }
        });
      } else {
        const errorResponse = await response.json();
        console.error(errorResponse.message);
        toast.warning(errorResponse.message);
      }
    } catch (error) {
      console.error("Error inserting data:", error);
      toast.error('Error inserting data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = () => {
    navigate("/NumberSeries", {
      state: {
        refreshGrid: true,
        preservedInputs: location.state?.preservedInputs
      }
    });
  };

  const handleKeyDown = async (e, nextFieldRef, value, hasValueChanged, setHasValueChanged) => {
    if (e.key === 'Enter') {
      if (hasValueChanged) {
        await handleKeyDownStatus(e);
        setHasValueChanged(false);
      }
      if (value) {
        nextFieldRef.current.focus();
      } else {
        e.preventDefault();
      }
    }
  };

  const handleKeyDownStatus = async (e) => {
    if (e.key === 'Enter' && hasValueChanged) {
      setHasValueChanged(false);
    }
  };

  return (
    <div className="container-fluid Topnav-screen">
      <div>
        <div>
          {loading && <LoadingScreen />}
          <ToastContainer position="top-right" className="toast-design" theme="colored" />
          <div className="shadow-lg p-1 bg-light rounded main-header-box">
            <div className="header-flex">
              <h1 className="page-title">{mode === "update" ? 'Update Number Series ' : 'Add Number Series'}</h1>
              <div className="action-wrapper">
                <div className="action-icon delete" onClick={handleNavigate}>
                  <span className="tooltip">Close</span>
                  <i className="fa-solid fa-xmark"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="shadow-lg p-3 bg-light rounded mt-2 container-form-box">
            <div className="row g-3">

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedscreentype ? "has-value" : ""} 
                  ${isSelectedscreentype ? "is-focused" : ""}`}
                  title="Please Select the Screen Type"
                >
                  <Select
                    id="status"
                    value={selectedscreentype}
                    onChange={handleChangescreentype}
                    options={filteredOptionscreentype}
                    placeholder=" "
                    onFocus={() => setIsSelectedscreentype(true)}
                    onBlur={() => setIsSelectedscreentype(false)}
                    classNamePrefix="react-select"
                    isClearable
                    ref={screentype}
                    readOnly={mode === "update"}
                    isDisabled={mode === "update"}
                    onKeyDown={(e) => handleKeyDown(e, startyear, screentype)}
                  />
                  <label className={`floating-label ${error && !Screen_Type ? 'text-danger' : ''}`}>Screen Type<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="acc"
                    className="exp-input-field form-control"
                    type="date"
                    placeholder=""
                    required
                    title="Please Enter the Start Year"
                    value={Start_Year}
                    onChange={(e) => setStart_Year(e.target.value)}
                    maxLength={9}
                    ref={startyear}
                    onKeyDown={(e) => handleKeyDown(e, endyear, startyear)}
                  />
                  <label className={`exp-form-labels ${error && !Start_Year ? 'text-danger' : ''}`}>Start Year<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="acc"
                    className="exp-input-field form-control"
                    type="date"
                    placeholder=""
                    required
                    title="Please Enter the End Year"
                    value={End_Year}
                    onChange={(e) => setEnd_Year(e.target.value)}
                    maxLength={9}
                    ref={endyear}
                    onKeyDown={(e) => handleKeyDown(e, strtno, endyear)}
                  />
                  <label className={`exp-form-labels ${error && !End_Year ? 'text-danger' : ''}`}>End Year<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="acc"
                    className="exp-input-field form-control"
                    type="number"
                    placeholder=""
                    required
                    title="Please Enter the Start No"
                    value={Start_No}
                    onChange={(e) => setStart_No(e.target.value)}
                    maxLength={9}
                    ref={strtno}
                    onKeyDown={(e) => handleKeyDown(e, runno, strtno)}
                  />
                  <label className={`exp-form-labels ${error && !Start_No ? 'text-danger' : ''}`}>Start No<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="acc"
                    className="exp-input-field form-control"
                    type="number"
                    placeholder=""
                    required
                    title="Please Enter the Running No"
                    value={Running_No}
                    onChange={(e) => setRunning_No(e.target.value)}
                    maxLength={9}
                    ref={runno}
                    onKeyDown={(e) => handleKeyDown(e, endno, runno)}
                  />
                  <label className={`exp-form-labels ${error && Running_No === "" ? 'text-danger' : ''}`}>Running No<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    id="acc"
                    className="exp-input-field form-control"
                    type="number"
                    placeholder=""
                    required
                    title="Please Enter the End No"
                    value={End_No}
                    onChange={(e) => setEnd_No(e.target.value)}
                    maxLength={9}
                    ref={endno}
                    onKeyDown={(e) => handleKeyDown(e, text, endno)}
                  />
                  <label className={`exp-form-labels ${error && !End_No ? 'text-danger' : ''}`}>End No<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div className="inputGroup">
                  <input
                    className="exp-input-field form-control"
                    title="Please Enter the Text"
                    id='party_code'
                    autoComplete="off"
                    placeholder=" "
                    value={comtext}
                    onChange={(e) => secomtext(e.target.value)}
                    type="text"
                    ref={text}
                    onKeyDown={(e) => handleKeyDown(e, Status, text)}
                  />
                  <label className={`exp-form-labels ${error && !comtext ? 'text-danger' : ''}`}>Text<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedStatus ? "has-value" : ""} 
                  ${isSelectedStatus ? "is-focused" : ""}`}
                  title="Please Select the Status"
                >
                  <Select
                    id="status"
                    value={selectedStatus}
                    onChange={handleChangeStatus}
                    options={filteredOptionStatus}
                    placeholder=" "
                    onFocus={() => setIsSelectStatus(true)}
                    onBlur={() => setIsSelectStatus(false)}
                    classNamePrefix="react-select"
                    isClearable
                    ref={Status}
                    required
                    title="Please select a status"
                    onKeyDown={(e) => handleKeyDown(e, numpre, Status)}
                  />
                  <label className={`floating-label ${error && !selectedStatus ? 'text-danger' : ''}`}>Status<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedBoolean ? "has-value" : ""} 
                  ${isSelectedBoolean ? "is-focused" : ""}`}
                  title="Please Select the Number Prefix"
                >
                  <Select
                    id="numpref"
                    value={selectedBoolean}
                    onChange={handleChangeBoolean}
                    options={filteredOptionBoolean}
                    placeholder=" "
                    onFocus={() => setIsSelectBoolean(true)}
                    onBlur={() => setIsSelectBoolean(false)}
                    classNamePrefix="react-select"
                    isClearable
                    required
                    ref={numpre}
                    onKeyDown={(e) => handleKeyDown(e, bill, numpre)}
                  />
                  <label className={`floating-label ${error && !selectedBoolean ? 'text-danger' : ''}`}>Number Prefix<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedBillFormat ? "has-value" : ""} 
                  ${isSelectedBillFormat ? "is-focused" : ""}`}
                  title="Please Select the Bill Format"
                >
                  <Select
                    id="billFormat"
                    value={selectedBillFormat}
                    onChange={handleChangeBillFormat}
                    options={filteredOptionBillFormat}
                    placeholder=" "
                    onFocus={() => setIsSelectBillFormat(true)}
                    onBlur={() => setIsSelectBillFormat(false)}
                    classNamePrefix="react-select"
                    isClearable
                    required
                    ref={bill}
                    onKeyDown={(e) => handleKeyDown(e, CodeGenerate, bill)}
                  />
                  <label className={`floating-label ${error && !billFormat ? 'text-danger' : ''}`}>Bill Format<span className="text-danger">*</span></label>
                </div>
              </div>

              <div className="col-md-2">
                <div
                  className={`inputGroup selectGroup 
                  ${selectedCodeGenerate ? "has-value" : ""} 
                  ${isSelectedCodeGenerate ? "is-focused" : ""}`}
                  title="Please Select the Code Generate"
                >
                  <Select
                    id="codeGenerate"
                    value={selectedCodeGenerate}
                    onChange={handleChangeCodeGenerate}
                    options={filteredOptionCodeGenerate}
                    placeholder=" "
                    onFocus={() => setIsSelectCodeGenerate(true)}
                    onBlur={() => setIsSelectCodeGenerate(false)}
                    classNamePrefix="react-select"
                    isClearable
                    ref={CodeGenerate}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (mode === "create") {
                          handleInsert();
                        } else {
                          handleUpdate();
                        }
                      }
                    }}
                  />
                  <label className="floating-label">Code Generate</label>
                </div>
              </div>

              <div className="col-12">
                <div className="search-btn-wrapper">
                  {mode === "create" ? (
                    <div className="icon-btn save" onClick={handleInsert}>
                      <span className="tooltip">Save</span>
                      <i className="fa-solid fa-floppy-disk"></i>
                    </div>
                  ) : (
                    <div className="icon-btn update" onClick={handleUpdate}>
                      <span className="tooltip">Update</span>
                      <i className="fa-solid fa-pen-to-square"></i>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NumberSeriesInput;