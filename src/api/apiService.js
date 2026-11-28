import axiosinstance from './axiosinstance.js'

const apiService = async (httpMethod, url, reqBody = {}, reqHeader = {}) => {
  try {
    return await axiosinstance({ method: httpMethod, url, data: reqBody, headers: reqHeader })
  } catch (error) {
    return error
  }
}

export default apiService
