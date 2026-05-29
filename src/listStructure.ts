/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class Node<T> {
  public value: T;
  public next: Node<T> | null = null;
  public prev: Node<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class CircularDoublyLinkedList<T> {
  public head: Node<T> | null = null;
  public tail: Node<T> | null = null;
  public size = 0;

  constructor() {}

  /**
   * Appends a new item to the circular list.
   * If the list is empty, makes it the head and loops to itself.
   */
  public append(value: T): Node<T> {
    const newNode = new Node(value);

    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
      newNode.next = newNode;
      newNode.prev = newNode;
    } else {
      const currentTail = this.tail!;
      currentTail.next = newNode;
      newNode.prev = currentTail;

      newNode.next = this.head;
      this.head.prev = newNode;

      this.tail = newNode; // update tail
    }

    this.size++;
    return newNode;
  }

  /**
   * Finds a node in the list based on a matching predicate.
   */
  public findNode(predicate: (value: T) => boolean): Node<T> | null {
    if (!this.head) return null;

    let current = this.head;
    do {
      if (predicate(current.value)) {
        return current;
      }
      current = current.next!;
    } while (current !== this.head);

    return null;
  }

  /**
   * Returns a clean, flat array of all node values in order.
   */
  public toArray(): T[] {
    const arr: T[] = [];
    if (!this.head) return arr;

    let current = this.head;
    do {
      arr.push(current.value);
      current = current.next!;
    } while (current !== this.head);

    return arr;
  }

  /**
   * Returns a flat array of the actual Nodes inside the list.
   */
  public toNodeArray(): Node<T>[] {
    const arr: Node<T>[] = [];
    if (!this.head) return arr;

    let current = this.head;
    do {
      arr.push(current);
      current = current.next!;
    } while (current !== this.head);

    return arr;
  }
}
