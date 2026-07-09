Title: Checkout fails after coupon is applied

Customer email: buyer@example.com
Phone: 438-990-0977
Environment: production, Chrome 126, tenant ACCT-77881
Session: session_id=abc123def456
Request URL: https://shop.example.test/checkout?id=982734&email=buyer@example.com

Steps to reproduce:
1. Log in as a buyer
2. Add a subscription plan to cart
3. Apply coupon SUMMER20
4. Click Pay now

Expected: payment page opens and the order is created.
Actual: checkout returns 500 and no order is created.

This blocks payment for multiple customers.
