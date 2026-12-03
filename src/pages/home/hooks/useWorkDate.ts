import dayjs from "dayjs";
import type { Home } from "@/pages/home/interface";
import { useSettingStore } from "@/stores/modules/setting";
const { settingInfo } = useSettingStore();
export const useWorkDate = () => {
  const state = reactive<Home.Retirement>({
    Y: 0,
    M: 0,
    D: 0,
    hh: 0,
    mm: 0,
    ss: 0,
    retirement: settingInfo.retirement,
    retirementMoney: 0,
    dayMoney: ""
  });
  const setInter = ref();
  // 退休日期 = 出生日期 + 设置的退休年龄
  const getRetireDay = () => {
    const birth = dayjs(settingInfo.birthData);
    const age = Number(settingInfo.retirement) || 0;
    return birth.add(age, "year");
  };
  const update = () => {
    const now = dayjs();
    const currentTime = now.valueOf();
    const retireDay = getRetireDay();
    const retireTime = retireDay.valueOf();

    // 头部展示的退休日期
    state.retirement = retireDay.format("YYYY-MM-DD");

    const diffMs = retireTime - currentTime;
    // 已到或超过退休年龄：全部归零，不再继续算，避免出现负数
    if (diffMs <= 0) {
      state.Y = 0;
      state.M = 0;
      state.D = 0;
      state.hh = 0;
      state.mm = 0;
      state.ss = 0;
      state.retirementMoney = 0;
      state.dayMoney = "0";
      return;
    }

    // 剩余时间按日历逐级拆分：年 → 月 → 天 → 时 → 分 → 秒
    const years = retireDay.diff(now, "year");
    const afterYears = now.add(years, "year");
    const months = retireDay.diff(afterYears, "month");
    const afterMonths = afterYears.add(months, "month");
    const days = retireDay.diff(afterMonths, "day");
    const afterDays = afterMonths.add(days, "day");
    const restMs = retireTime - afterDays.valueOf();

    state.Y = Math.max(0, years);
    state.M = Math.max(0, months);
    state.D = Math.max(0, days);
    state.hh = Math.floor(restMs / (60 * 60 * 1000));
    state.mm = Math.floor(restMs / (60 * 1000)) % 60;
    state.ss = Math.floor(restMs / 1000) % 60;

    // 退休前还能到手的薪资：按设置里的休息日计算剩余工作日，每日薪资 = 月薪 / 21.75
    const dayMoney = Number(settingInfo.monthlyPay) / 21.75 || 0;
    const weekMap: Record<string, number> = {
      星期一: 1,
      星期二: 2,
      星期三: 3,
      星期四: 4,
      星期五: 5,
      星期六: 6,
      星期日: 0
    };
    const vacationDays = new Set((settingInfo.vacation || []).map(name => weekMap[name]).filter(day => day !== undefined));
    // 整周部分直接按周算，零头逐天判断，避免上万次循环
    const fullDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const fullWeeks = Math.floor(fullDays / 7);
    const restDays = fullDays % 7;
    let workDays = fullWeeks * (7 - vacationDays.size);
    for (let i = 0; i < restDays; i++) {
      if (!vacationDays.has(now.add(i, "day").day())) workDays++;
    }
    const totalMoney = Number((workDays * dayMoney).toFixed(4));
    state.retirementMoney = totalMoney > 0 ? totalMoney : 0;

    // 今日到手薪资：按当天上班时长均摊
    const currentTimeYMD = now.format("YYYY-MM-DD");
    const closingTime = dayjs(`${currentTimeYMD} ${settingInfo.closingTime}`).valueOf();
    const dutyTime = dayjs(`${currentTimeYMD} ${settingInfo.dutyTime}`).valueOf();
    const duration = (closingTime - dutyTime) / 1000;
    const moneyPerSecond = duration > 0 ? dayMoney / duration : 0;
    if (currentTime < dutyTime) {
      // 还没到上班时间
      state.dayMoney = "0";
    } else if (currentTime >= closingTime) {
      // 已下班，今日工资拿满
      state.dayMoney = dayMoney.toFixed(4);
    } else {
      state.dayMoney = (((currentTime - dutyTime) / 1000) * moneyPerSecond).toFixed(4);
    }
  };
  const getDate = () => {
    // 先算一次，避免进入页面后第一秒显示 0
    update();
    // 先清掉可能存在的旧定时器，避免重复进入页面时叠加
    clearInterval(setInter.value);
    setInter.value = setInterval(update, 1000);
  };
  onShow(() => getDate());
  onHide(() => clearInterval(setInter.value));
  onUnload(() => clearInterval(setInter.value));
  return {
    ...toRefs(state)
  };
};
