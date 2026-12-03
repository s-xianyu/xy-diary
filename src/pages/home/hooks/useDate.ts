import dayjs from "dayjs";
import type { Home } from "../interface/index";
export const useDate = () => {
  const state = reactive<Home.Date>({
    D: dayjs().format("DD"),
    M: dayjs().format("MM"),
    Y: dayjs().format("YYYY"),
    hh: dayjs().format("HH"),
    mm: dayjs().format("mm"),
    ss: dayjs().format("ss"),
    time: dayjs().format("YYYY-MM-DD HH:mm:ss")
  });
  const setInter = ref();
  const getDate = () => {
    // 先清掉可能存在的旧定时器，避免重复进入页面时叠加
    clearInterval(setInter.value);
    setInter.value = setInterval(() => {
      const now = dayjs();
      state.time = now.format("YYYY-MM-DD HH:mm:ss");
      state.Y = now.format("YYYY");
      state.M = now.format("MM");
      state.D = now.format("DD");
      state.hh = now.format("HH");
      state.mm = now.format("mm");
      state.ss = now.format("ss");
    }, 1000);
  };
  onShow(() => getDate());
  onHide(() => clearInterval(setInter.value));
  onUnload(() => clearInterval(setInter.value));
  return {
    ...toRefs(state)
  };
};
