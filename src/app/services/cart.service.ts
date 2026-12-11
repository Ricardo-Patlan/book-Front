import { Injectable, computed, signal } from '@angular/core';
import { Book, CartItem } from '../models/api.models';

const CART_KEY = 'libreria_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>(JSON.parse(localStorage.getItem(CART_KEY) || '[]'));
  count = computed(() => this.items().reduce((acc, item) => acc + item.quantity, 0));
  total = computed(() =>
    this.items().reduce((acc, item) => acc + item.price * item.quantity, 0),
  );

  private save(items: CartItem[]) {
    this.items.set(items);
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }

  add(book: Book, quantity = 1) {
    const items = [...this.items()];
    const item = items.find((cartItem) => cartItem.bookId === book.id);
    if (item) {
      item.quantity += quantity;
    } else {
      items.push({
        bookId: book.id,
        title: book.title,
        price: book.price,
        imageUrl: book.imageUrl,
        quantity,
      });
    }
    this.save(items);
  }

  setQuantity(bookId: number, quantity: number) {
    this.save(
      this.items().map((item) =>
        item.bookId === bookId ? { ...item, quantity: Math.max(quantity, 1) } : item,
      ),
    );
  }

  remove(bookId: number) {
    this.save(this.items().filter((item) => item.bookId !== bookId));
  }

  clear() {
    this.save([]);
  }
}
