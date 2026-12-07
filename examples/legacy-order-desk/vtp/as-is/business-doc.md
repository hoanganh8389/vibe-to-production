# App: Order Desk

## Purpose

A small shop takes 10 to 40 customer orders a day by phone and chat. Staff need one book to write an order, confirm it, cancel it when the customer changes their mind, and see the revenue of each day. This document describes what the existing Order Desk app does today (AS-IS), read from its source, plus the one rule its owner intends but the server does not enforce.

## Users and roles

- Staff: creates orders, confirms a draft, cancels a draft
- Manager: does everything Staff does, creates orders with a discount above 10%, cancels a confirmed order

## Master data

- partner (customers)
- item (products with a price)
- employee (the user who created the order)

## Records

- Order: code, customer (partner), status, discount percent, total, created by (employee), created at, cancel reason
- Order line: order, product (item), quantity, unit price

## Workflow

- Order: draft -> confirmed [guard: BR-3]
- Order: draft -> cancelled
- Order: confirmed -> cancelled [guard: BR-5]

## Business rules

- BR-1: Order total is the sum of quantity times unit price, reduced by the discount percent, rounded to whole dong; quantity is a positive whole number and discount is between 0 and 100.
- BR-2: A discount above 10% needs a Manager to create the order.
- BR-3: Only a draft order can be confirmed.
- BR-4: Daily revenue counts confirmed orders only.
- BR-5: Only a Manager can cancel a confirmed order; Staff can cancel a draft.

## Reports

- Daily revenue: number of confirmed orders and their total per day

## Integrations

- None

## Acceptance tests

- AT-1: Given 2 items at 350,000 and 3 items at 25,000 with a 10% discount, when a Manager saves the order, then the total is 697,500 and the status is draft (BR-1).
- AT-2: Given a discount of 15%, when Staff saves the order, then the app refuses; when a Manager saves it, then it is accepted (BR-2).
- AT-3: Given a draft order, when Staff confirms it twice, then the first succeeds and the second is refused (BR-3).
- AT-4: Given two confirmed orders of 400,000 and 499,500 on 2026-11-01 and one cancelled order, when the daily revenue is read, then that day shows 2 orders and 899,500 (BR-4).
- AT-5: Given a draft order, when Staff cancels it, then its status is cancelled (BR-5).
- AT-6: Given a negative quantity or a discount of 150%, when a Manager saves the order, then the app refuses (BR-1).
- AT-7: Given a confirmed order, when Staff sends the cancel request directly, then the app refuses and the order stays confirmed; when a Manager cancels it, then it is cancelled (BR-5).

## Out of scope

- Invoices, payments, stock and accounting entries
- More than one shop or branch
- Customer and product maintenance screens (data is seeded)
