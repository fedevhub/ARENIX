import api from "@/lib/api";

export const getPendapatan = () => {
  return api.get("/booking/pendapatan");
};

export const getPendapatanData = () => {
  return api.get("/booking/pendapatan/ringkasan");
};
