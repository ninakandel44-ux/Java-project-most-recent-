package com.clothing.product;

import java.util.List;

public class CartDto {

    private Long id;
    private Long customerId;
    private List<CartItemDto> items;

    public CartDto() {}

    public CartDto(Long id, Long customerId, List<CartItemDto> items) {
        this.id = id;
        this.customerId = customerId;
        this.items = items;
    }

    public Long getId() {
        return id;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public List<CartItemDto> getItems() {
        return items;
    }

    public void setItems(List<CartItemDto> items) {
        this.items = items;
    }
}
