<template>
  <view class="setting">
    <template v-if="!pageLoading">
      <s-car>
        <view class="img">
          <image src="https://s21.ax1x.com/2024/08/19/pAPljC4.png" style="width: 300px; height: 300px; opacity: 0.2"></image>
        </view>
        <view class="box">
          <up-form>
            <up-form-item class="u-border-bottom" label="出生日期" label-width="80">
              <view class="uni-input" @click="openPicker('birthData')">{{ form.birthData }}</view>
            </up-form-item>
            <up-form-item class="u-border-bottom" label="上班时间" label-width="80">
              <view class="uni-input" @click="openPicker('dutyTime')">{{ form.dutyTime }}</view>
            </up-form-item>
            <up-form-item class="u-border-bottom" label="下班时间" label-width="80">
              <view class="uni-input" @click="openPicker('closingTime')">{{ form.closingTime }}</view>
            </up-form-item>
            <up-form-item class="u-border-bottom" label="退休年龄" label-width="80">
              <view class="uni-input" @click="openPicker('retirement')">{{ form.retirement }}</view>
            </up-form-item>
            <up-form-item class="u-border-bottom" label="平均月薪" label-width="80">
              <up-input v-model="form.monthlyPay" border="none" placeholder="请输入平均月薪" type="digit" />
            </up-form-item>
            <up-form-item class="u-border-bottom" label="现有积蓄" label-width="80">
              <up-input v-model="form.savingsPay" border="none" placeholder="请输入现有积蓄" type="digit" />
            </up-form-item>
            <up-form-item label="每月开销" label-width="80">
              <up-input v-model="form.expensesPay" border="none" placeholder="请输入每月开销" type="digit" />
            </up-form-item>
          </up-form>
        </view>
      </s-car>
      <view class="btn">
        <view class="btn-commit" @click="commit">决定了鸭</view>
      </view>
    </template>
    <s-loading v-else />

    <!-- 选择弹层：放在页面根节点，避免被表单容器的 overflow 裁剪 -->
    <up-picker
      :show="activePicker === 'birthData'"
      :columns="dateColumns"
      :default-index="birthIndexes"
      close-on-click-overlay
      title="选择出生日期"
      @cancel="closePicker"
      @close="closePicker"
      @confirm="confirmBirthData"
    />
    <up-picker
      :show="activePicker === 'dutyTime'"
      :columns="timeColumns"
      :default-index="timeIndexes('dutyTime')"
      close-on-click-overlay
      title="选择上班时间"
      @cancel="closePicker"
      @close="closePicker"
      @confirm="confirmTime($event, 'dutyTime')"
    />
    <up-picker
      :show="activePicker === 'closingTime'"
      :columns="timeColumns"
      :default-index="timeIndexes('closingTime')"
      close-on-click-overlay
      title="选择下班时间"
      @cancel="closePicker"
      @close="closePicker"
      @confirm="confirmTime($event, 'closingTime')"
    />
    <up-picker
      :show="activePicker === 'retirement'"
      :columns="[ageList]"
      :default-index="[retirementIndex]"
      close-on-click-overlay
      title="选择退休年龄"
      @cancel="closePicker"
      @close="closePicker"
      @confirm="confirmRetirement"
    />

    <up-toast ref="uToast" />
  </view>
</template>
<script lang="ts" setup>
import { useSettingStore } from "@/stores/modules/setting";
import { deepClone } from "uview-plus";

type PickerKey = "birthData" | "dutyTime" | "closingTime" | "retirement";
type PickerEvent = { indexs: number[] };

const uToast = ref();
let { settingInfo } = useSettingStore();
const form = reactive(deepClone(settingInfo));
const ageList = ["35", "40", "45", "50", "55", "60", "65"];
const pageLoading = ref(true);
const activePicker = ref<PickerKey | "">("");

// 日期列：出生年份到今年
const years = Array.from({ length: new Date().getFullYear() - 1939 }, (_, i) => String(1940 + i));
const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
const dateColumns = [years, months, days];

// 时间列：与原 picker 的 06:00 - 21:00 范围保持一致
const hours = Array.from({ length: 16 }, (_, i) => String(i + 6).padStart(2, "0"));
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const timeColumns = [hours, minutes];

const indexOf = (list: string[], value: unknown) => Math.max(0, list.indexOf(String(value ?? "")));

const birthIndexes = computed(() => {
  const [year = "", month = "", day = ""] = String(form.birthData || "").split("-");
  return [indexOf(years, year), indexOf(months, month), indexOf(days, day)];
});
const timeIndexes = (name: "dutyTime" | "closingTime") => {
  const [hour = "", minute = ""] = String(form[name] || "").split(":");
  return [indexOf(hours, hour), indexOf(minutes, minute)];
};
const retirementIndex = computed(() => {
  const index = ageList.findIndex(item => item === String(form.retirement));
  return index < 0 ? 0 : index;
});

const openPicker = (name: PickerKey) => {
  activePicker.value = name;
};
const closePicker = () => {
  activePicker.value = "";
};
const confirmBirthData = ({ indexs }: PickerEvent) => {
  const year = years[indexs[0]] ?? years[0];
  const month = months[indexs[1]] ?? months[0];
  const maxDay = new Date(Number(year), Number(month), 0).getDate();
  const day = String(Math.min(Number(days[indexs[2]] ?? 1), maxDay)).padStart(2, "0");
  form.birthData = `${year}-${month}-${day}`;
  closePicker();
};
const confirmTime = ({ indexs }: PickerEvent, name: "dutyTime" | "closingTime") => {
  form[name] = `${hours[indexs[0]] ?? hours[0]}:${minutes[indexs[1]] ?? minutes[0]}`;
  closePicker();
};
const confirmRetirement = ({ indexs }: PickerEvent) => {
  form.retirement = ageList[indexs[0]] ?? ageList[0];
  closePicker();
};

onShow(() => {
  setTimeout(() => {
    pageLoading.value = false;
  }, 500);
});

const commit = () => {
  settingInfo.birthData = form.birthData;
  settingInfo.dutyTime = form.dutyTime;
  settingInfo.closingTime = form.closingTime;
  settingInfo.retirement = form.retirement;
  settingInfo.monthlyPay = form.monthlyPay;
  settingInfo.savingsPay = form.savingsPay;
  settingInfo.expensesPay = form.expensesPay;
  uToast.value.show({
    message: "数据已经更新啦！",
    type: "success",
    complete() {
      uni.navigateBack();
    }
  });
};
</script>

<style lang="scss" scoped>
.setting {
  position: relative;
  padding: 30rpx;
  :deep(uni-input),
  :deep(.uni-input) {
    line-height: 36px;
    height: 36px;
  }
  .img {
    @include wh(100rpx, 80rpx);
    position: relative;
    /* 装饰图会溢出容器盖住下方表单，禁用点击避免拦截下拉框的点击事件 */
    pointer-events: none;
    :deep(image) {
      pointer-events: none;
    }
  }
  .box {
    background: #ffffff;
    padding: 0 30rpx;
  }
  .btn {
    @include wh(100%, auto);
    @include flexCenter;
    padding-top: 40rpx;
    &-commit {
      @include flexCenter;
      @include wh(80%, 110rpx);
      border-radius: 50rpx;
      border: 2px solid $uni-font;
      background: $uni-color;
      color: $uni-font;
      font-size: 40rpx;
    }
  }
}
</style>
