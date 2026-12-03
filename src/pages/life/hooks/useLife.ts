import type { Life } from "../interface/index";
import dayjs from "dayjs";
import dayOfYear from "dayjs/plugin/dayOfYear";
dayjs.extend(dayOfYear);
export const useLife = () => {
  const state = reactive<Life.Info>({
    list: [
      {
        title: "今日已过去",
        num: 0,
        percent: 0,
        suffix: "小时",
        type: "aqua"
      },
      {
        title: "这周已过去",
        num: 0,
        percent: 0,
        suffix: "天",
        type: "copper"
      },
      {
        title: "本月已过去",
        num: 0,
        percent: 0,
        suffix: "天",
        type: "candy"
      },
      {
        title: "今年已过去",
        num: 0,
        percent: 0,
        suffix: "天",
        type: "neon"
      }
    ]
  });
  const percent = (value: number, total: number) => Number(((value / total) * 100).toFixed(1));
  const getDate = () => {
    const now = dayjs();
    const hour = now.hour();
    // 周日 day() 为 0，按周一为一周开始，周日已过去 6 天
    const weekPassed = now.day() === 0 ? 6 : now.day() - 1;
    const monthPassed = now.date() - 1;
    const yearPassed = now.dayOfYear();
    const values: Array<[number, number]> = [
      [hour, percent(hour, 24)],
      [weekPassed, percent(weekPassed, 7)],
      [monthPassed, percent(monthPassed, 30)],
      [yearPassed, percent(yearPassed, 365)]
    ];
    state.list.forEach((item, index) => {
      item.num = values[index][0];
      item.percent = values[index][1];
    });
  };
  onShow(() => getDate());
  return {
    ...toRefs(state)
  };
};
