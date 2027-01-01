export const company = {
  name: "㈜비에스엔텍",
  tel: "02-592-7993",
  fax: "02-592-7994",
  email: "admin@bsntech.co.kr",
  address: "서울특별시 서초구 서운로 19 서초월드빌딩 1307~1310호",
  ceo: "이문영",
  regNo: "774-87-00081",
};

export const nav = [
  ["/business/", "금융 IT"],
  ["/ai/", "AI·신사업"],
  ["/security/", "사이버보안"],
  ["/solutions/cryptolab/", "동형암호"],
  ["/solutions/", "솔루션"],
  ["/experience/", "기술 체험관"],
  ["/projects/", "수행실적"],
  ["/company/", "회사소개"],
];
export const topics = [
  "금융 IT",
  "BPR", "EDMS", "대외 연계", "내부통제",
  "지급결제",
  "ISO 20022",
  "CLS",
  "역외 원화결제",
  "GO AiSE",
  "Open XDR",
  "동형암호",
  "AI·신사업",
  "금융 AI",
  "HRMS",
  "SRI",
  "사이버보안",
  "Illumio",
  "Tgate",
  "TgateSDP",
  "IT 자산관리",
  "기타",
];
export const payments = [
  ["/cases/payments/", "지급결제 포트폴리오"],
  ["/cases/iso-20022/", "한은망 ISO 20022"],
  ["/cases/cls/", "CLS 결제회원 업무"],
  ["/cases/offshore-krw/", "역외 원화결제"],
];
export const contact = (topic) =>
  topic ? "/contact/?topic=" + encodeURIComponent(topic) : "/contact/";
