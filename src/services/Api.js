import axios from 'axios';
const ApiURL = "http://74.225.226.138:8000/api/" 
          // 'http://127.0.0.1:8000/api/' for localhost testing
// Legal Drafting 
export const draftDocumentList =()=>{  
    const response =  axios.get(`${ApiURL}upload-drafts/list_drafts/`,
      {withCredentials:true}
    )
    return response
} 
  
export const draftDocument = (selectedDomain,option) => {
    const response =  axios.post(
        `${ApiURL}query-process/query`,
        { domain: selectedDomain, sub_domain: option, prompt: "This prompt will be ignored." }
      );
      return response
}

export const retrieveDraft = (selectedDomain, selectedOption) => {
  return axios.post(`${ApiURL}upload-drafts/get_draft`, 
    { "domain":selectedDomain,
      "file_name":selectedOption}, {
    responseType: "blob",
    withCredentials:true
  });
};


export const uploadDraft = (uploadedFile,uploadDomain,uploadFileName) => {
  const formData = new FormData()
  formData.append("file", uploadedFile);
  formData.append("domain", uploadDomain);
  formData.append("file_name", uploadFileName);

  const response =  axios.post(
      `${ApiURL}upload-drafts/upload_drafts/`,
      formData,
      {headers: 
        { "Content-Type": "multipart/form-data" },
        withCredentials: true
      }
    );
    return response
}

// Custom Draft
export const customDraftApi = (file,documentType,inputText,keyValues) => {
    const formData = new FormData();
      if (file) {
        formData.append("sample_file", file);
      }

        formData.append("document_type", documentType);
        if (inputText){
          formData.append("input_text", inputText);
        }
        // Convert key-value pairs to JSON and append
        const metadata = keyValues.reduce((acc, { key, value }) => {
          if (key.trim() !== "" && value.trim() !== "") {
            acc[key] = value;
          }
          return acc;
        }, {});

        formData.append("options", JSON.stringify(metadata));


    const response =  axios.post(
        `${ApiURL}custom-doc/generate_custom_draft`,
        formData,
        {
          headers: 
          { "Content-Type": "multipart/form-data" },
          withCredentials:true
        }
      );
      return response
}

export const editLegalDraft = (file,documentType,inputText) => {
    const formData = new FormData();
      if (file) {
        formData.append("sample_file", file);
      }

        formData.append("document_type", documentType);
        if (inputText){
          formData.append("input_text", inputText);
        }

    const response =  axios.post(
        `${ApiURL}custom-doc/generate_custom_draft`,
        formData,
        {
          headers: 
          { "Content-Type": "multipart/form-data" },
            withCredentials: true,
        }
      );
      return response
}

// Analysis 
export const analysis = (file,value) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("analysis_type", value);

    const response =  axios.post(
        `${ApiURL}summary/summarize_file`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true
        }
      );
      return response
}

// Legal Bot
export const legalBot = (input,flag, sessionId, file, presetPrompt, interviewer, interviewee) => {
    const formData = new FormData();
    formData.append("question", input);
    formData.append("with_file", flag);
    if (sessionId){
        formData.append("session_id",sessionId)
    }
    
    if (file) {
        formData.append("file", file);
    }
    if (presetPrompt) {
    formData.append('preset_prompt', presetPrompt);
  }
    else {
      formData.append('preset_prompt', '');
    }
    if (presetPrompt === 'cross_exam_prompts' && interviewer && interviewee) {
      formData.append('interviewer', interviewer);
      formData.append('interviewee', interviewee);
    }

    const response =  axios.post(
        `${ApiURL}legal-bot/legal_bot`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true
        }
      );
      return response
}

export const clearHistoryAPI = (sessionId,flag) => {

    axios.delete(`${ApiURL}clear-history/legal_bot/clear_history`, {
        data: {
            session_id: sessionId,
            with_file: flag,
        },
        headers: {
            "Content-Type": "multipart/form-data",
            withCredentials: true
        },
    });
}

export const suggestions = (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response =  axios.post(
        `${ApiURL}faq/legal_bot/faq`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true}
      );
      return response
}


// Document Comparator

export const redlineComparator = (file1,file2) => {
    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);
    
    const response =  axios.post(
        `${ApiURL}redline-analysis/redline_analysis`,
        formData,
        {headers: { "Content-Type": "multipart/form-data"},
        responseType: "blob",
        withCredentials: true
      }
      );
      return response
}

export const contextualComparator = (file1,file2) => {
    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);

    const response =  axios.post(
        `${ApiURL}compare-doc/compare_documents`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true}
      );
      return response
}

export const impactAnalysis = (file1,file2) => {
    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);
    formData.append("deep_search", true);

    const response =  axios.post(
        `${ApiURL}redline-analysis/redline_analysis`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true
        }
      );
      return response
}

// User Management 

export const signUpApi = async (username, email, password, firstname, lastname) => {
  try {
  const payload = { username: username,
    mail_id: email,
    password: password,
    first_name: firstname,
    last_name: lastname
  };

  const response = await axios.post(
    `${ApiURL}auth/signup`,
    payload,
    {
      headers: { "Content-Type": "application/json" },
      withCredentials: true
    }
  );
  return response;
  } catch (error) {
    throw error;
  }
};



export const loginApi = async (email, password) => {
  try {
    const payload = {
    identifier: email,
    password: password
    }
    if (email ==='admin@flairminds.com' && password === 'admin') {
      const mockResponse = {
        status: 200,
        data: {
          token: 'mock-admin-token',
          user: {
            email: 'admin@flairminds.com',
            role: 'admin',
          },
          message: 'Admin login successful',
        },
      };
      return mockResponse;
    }
    const response = await axios.post(`${ApiURL}auth/login`,
       payload,
    {
      headers: { "Content-Type": "application/json" },
      withCredentials: true
    }
    );

    return response;
  } catch (error) {
    throw error;
  }
};


export const logoutApi = async () => {
  try {
  
    const response = await axios.post(`${ApiURL}auth/logout`);
    return response;
  } catch (error) {
    throw error;
  }
};