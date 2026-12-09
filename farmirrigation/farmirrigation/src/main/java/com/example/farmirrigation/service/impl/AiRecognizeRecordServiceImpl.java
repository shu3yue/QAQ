package com.example.farmirrigation.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.entity.AiRecognizeRecord;
import com.example.farmirrigation.mapper.AiRecognizeRecordMapper;
import com.example.farmirrigation.service.AiRecognizeRecordService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * AI 巡检照片异常识别服务（本地规则引擎模拟）
 * 不依赖任何外部 AI 接口（避免密钥/费用问题），基于预设关键词规则匹配：
 *   - 图片文件名（如 leak_001.jpg / rust_valve.jpg / crack_pipe.png）
 *   - 巡检说明中的异常关键词
 * 返回结构模拟真实 AI：故障类型、异常描述、置信度。
 * 答辩时：上传文件名带 leak/rust/crack 的图片，或在巡检说明里写"渗漏/锈蚀/裂纹"，
 *         即可得到有置信度的 AI 识别结果，保存到 ai_recognize_record 表。
 */
@Service
public class AiRecognizeRecordServiceImpl
        extends ServiceImpl<AiRecognizeRecordMapper, AiRecognizeRecord>
        implements AiRecognizeRecordService {

    // 故障识别规则：关键词 → 故障类型 → 异常描述模板
    private static final String[][] RULES = {
            // 关键词                  故障类型        描述模板
            {"leak,渗漏,漏水,滴水",     "管道渗漏",      "AI检测到设备存在渗漏迹象，疑似密封圈老化或连接处松动"},
            {"rust,锈蚀,生锈,氧化",     "锈蚀腐蚀",      "AI检测到设备表面存在明显锈蚀，建议除锈刷漆保养"},
            {"crack,裂纹,裂缝,破损",    "结构破损",      "AI检测到设备存在裂纹/破损，可能影响结构强度"},
            {"pipe,管道,pipeleak",      "管道异常",      "AI检测到管道部位存在异常，建议进一步检查"},
            {"valve,阀门,valvestuck",   "阀门卡顿",      "AI检测到阀门部位异常，疑似积垢或润滑不足"},
            {"pump,水泵,pumpoff",       "水泵故障",      "AI检测到水泵部位异常，建议检查电机绕组与轴承"},
            {"nozzle,喷头,clog",        "喷头堵塞",      "AI检测到喷头出水异常，疑似孔眼被泥沙堵塞"},
            {"normal,正常,ok",          "正常",          "AI识别为设备外观正常，未发现明显故障特征"},
    };

    @Override
    public Map<String, Object> recognize(String photoPath, String remark, Long inspectRecordId) {
        String hay = (photoPath == null ? "" : photoPath.toLowerCase()) + " " + (remark == null ? "" : remark.toLowerCase());

        String matchedType = "未识别";
        String matchedDesc = "未匹配到预设故障特征，请人工核对";
        double confidence = 0.60; // 基础置信度

        for (String[] rule : RULES) {
            String[] kws = rule[0].split(",");
            int hitCount = 0;
            for (String kw : kws) {
                if (hay.contains(kw.trim().toLowerCase())) hitCount++;
            }
            if (hitCount > 0) {
                matchedType = rule[1];
                matchedDesc = rule[2];
                confidence = 0.75 + Math.min(hitCount * 0.05, 0.20); // 命中关键词越多，置信度越高
                break;
            }
        }

        // 保存识别记录
        AiRecognizeRecord rec = new AiRecognizeRecord();
        rec.setInspectRecordId(inspectRecordId);
        rec.setPhotoPath(photoPath);
        rec.setFaultType(matchedType);
        rec.setFaultDesc(matchedDesc);
        rec.setConfidence(BigDecimal.valueOf(Math.round(confidence * 100.0) / 100.0));
        rec.setRecognizeTime(LocalDateTime.now());
        rec.setCreateTime(LocalDateTime.now());
        rec.setDeleted(0);
        baseMapper.insert(rec);

        Map<String, Object> result = new HashMap<>();
        result.put("recognizeId", rec.getId());
        result.put("faultType", matchedType);
        result.put("faultDesc", matchedDesc);
        result.put("confidence", rec.getConfidence());
        result.put("isNormal", "正常".equals(matchedType));
        result.put("aiEngine", "本地规则引擎（模拟图像识别）");
        return result;
    }
}
