package com.clothing.product;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.Optional;

@RestController
@CrossOrigin("*")
@RequestMapping("/carts")
public class CartController {

    @Autowired private CartRepository cartRepo;
    @Autowired private ProductRepository productRepo;

    private Cart getOrCreateCart(Long customerId) {
        return cartRepo.findByCustomerId(customerId).orElseGet(() -> {
            Cart c = new Cart();
            c.setCustomerId(customerId);
            return cartRepo.save(c);
        });
    }

    @GetMapping("/{customerId}")
    public Cart getCart(@PathVariable Long customerId) {
        return getOrCreateCart(customerId);
    }

    static class AddItemRequest {
        public Long productId;
        public int quantity;
    }

    @PostMapping("/{customerId}/items")
    public Cart addItem(@PathVariable Long customerId, @RequestBody AddItemRequest req) {
        Cart cart = getOrCreateCart(customerId);
        Product p = productRepo.findById(req.productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Optional<CartItem> existing = cart.getItems().stream()
                .filter(ci -> ci.getProductId().equals(p.getId()))
                .findFirst();

        if (existing.isPresent()) {
            CartItem ci = existing.get();
            ci.setQuantity(ci.getQuantity() + req.quantity);
        } else {
            CartItem ci = new CartItem();
            ci.setCart(cart);
            ci.setProductId(p.getId());
            ci.setProductName(p.getName());
            ci.setPrice(p.getPrice());
            ci.setQuantity(req.quantity);
            cart.getItems().add(ci);
        }
        return cartRepo.save(cart);
    }

    @PutMapping("/{customerId}/items/{itemId}")
    public Cart updateQty(@PathVariable Long customerId,
                          @PathVariable Long itemId,
                          @RequestParam int quantity) {
        Cart cart = getOrCreateCart(customerId);
        cart.getItems().stream()
                .filter(ci -> ci.getId().equals(itemId))
                .findFirst()
                .ifPresent(ci -> ci.setQuantity(quantity));
        return cartRepo.save(cart);
    }

    @DeleteMapping("/{customerId}/items/{itemId}")
    public Cart deleteItem(@PathVariable Long customerId, @PathVariable Long itemId) {
        Cart cart = getOrCreateCart(customerId);
        cart.getItems().removeIf(ci -> ci.getId().equals(itemId));
        return cartRepo.save(cart);
    }

    @DeleteMapping("/{customerId}")
    public void clearCart(@PathVariable Long customerId) {
        cartRepo.findByCustomerId(customerId).ifPresent(cartRepo::delete);
    }
}
