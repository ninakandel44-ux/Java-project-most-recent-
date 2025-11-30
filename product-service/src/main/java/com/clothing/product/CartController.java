package com.clothing.product;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin("*")
//@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/carts")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/{customerId}")
    public CartDto getCart(@PathVariable Long customerId) {
        return cartService.getOrCreateCart(customerId);
    }

    @PostMapping("/{customerId}/items")
    public CartDto addItem(@PathVariable Long customerId,
                           @RequestBody AddItemRequest req) {
        return cartService.addItem(customerId, req);
    }

    @PutMapping("/{customerId}/items/{itemId}")
    public CartDto updateItem(@PathVariable Long customerId,
                              @PathVariable Long itemId,
                              @RequestParam int quantity) {
        return cartService.updateItem(customerId, itemId, quantity);
    }

    @DeleteMapping("/{customerId}/items/{itemId}")
    public CartDto removeItem(@PathVariable Long customerId,
                              @PathVariable Long itemId) {
        return cartService.removeItem(customerId, itemId);
    }

    @DeleteMapping("/{customerId}")
    public void clearCart(@PathVariable Long customerId) {
        cartService.clearCart(customerId);
    }
}
