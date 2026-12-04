package com.healthlight.dto;

import lombok.Data;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

/**
 * 下单 DTO
 */
@Data
public class OrderDTO {

    private String address;

    private String remark;

    @NotNull(message = "订单项不能为空")
    private List<OrderItemDTO> items;

    @Data
    public static class OrderItemDTO {
        private Long dishId;
        private Integer quantity;
    }
}
