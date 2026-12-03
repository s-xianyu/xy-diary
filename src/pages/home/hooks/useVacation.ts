import type { Home } from "../interface/index";
import { useSettingStore } from "@/stores/modules/setting";
const { settingInfo } = useSettingStore();
export const useVacation = () => {
  const state = reactive<Home.Vacation>({
    day: 0,
    title: "",
    visible: false,
    vacationList: [
      { name: "星期一", checked: false, day: 1 },
      { name: "星期二", checked: false, day: 2 },
      { name: "星期三", checked: false, day: 3 },
      { name: "星期四", checked: false, day: 4 },
      { name: "星期五", checked: false, day: 5 },
      { name: "星期六", checked: false, day: 6 },
      { name: "星期日", checked: false, day: 0 }
    ],
    vacation: settingInfo.vacation
  });
  const getDate = () => {
    state.vacationList.forEach(item => {
      item.checked = state.vacation.includes(item.name);
    });
    settingInfo.vacation = state.vacation;
    // 没有勾选任何休息日：显示无休提示，不再展示天数（findIndex 会返回 -1）
    if (!state.vacationList.some(item => item.checked)) {
      state.day = 0;
      state.title = "可怕，不休息的吗";
      return;
    }
    // 从今天起向后找最近的休息日（列表拼两遍，跨周也能找到）
    const index = state.vacationList.findIndex(item => item.day === new Date().getDay());
    const list = [...state.vacationList, ...state.vacationList];
    list.splice(0, index);
    state.day = list.findIndex(item => item.checked);
    if (state.day > 0) {
      state.title = "距离放假还有";
    } else {
      state.title = "今天休息日，开心";
    }
  };
  const commit = () => {
    state.vacation = state.vacationList.filter(item => item.checked).map(item => item.name);
    getDate();
  };
  onShow(() => getDate());
  return {
    ...toRefs(state),
    commit
  };
};
