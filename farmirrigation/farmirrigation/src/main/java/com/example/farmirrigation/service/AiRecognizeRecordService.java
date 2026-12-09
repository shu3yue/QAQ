package com.example.farmirrigation.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.farmirrigation.entity.AiRecognizeRecord;

import java.util.Map;

public interface AiRecognizeRecordService extends IService<AiRecognizeRecord> {
    /**
     * 模拟AI图像识别：根据图片文件名关键词（如 leak/rust/crack/pipe）或
     * 巡检说明中的异常特征，匹配预设的故障识别规则，返回识别结果。
     * 不依赖外部API，纯本地规则引擎，答辩时真实可跑。
     */
    Map<String, Object> recognize(String photoPath, String remark, Long inspectRecordId);
}
