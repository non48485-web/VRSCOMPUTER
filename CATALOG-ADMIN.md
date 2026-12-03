# VRS product catalog administration

The public catalog reads `data/products.json`. An empty array displays no products. Each category page shows only published products in its category.

Open `admin.html` on the deployed site. Connect with a GitHub fine-grained personal access token belonging to an account with write access to `non48485-web/VRSCOMPUTER`, restricted to that repository with **Contents: read and write**. Do not send the token in chat or commit it to the repository. The admin page keeps it in memory until the page is closed, refreshed, or disconnected. GitHub authorizes each change; the page does not use the old PIN. A token with repository contents write permission can change repository files and should be treated as a password. Use a short expiration and revoke it in GitHub if exposed.

Choose Add product, enter the name, category, USD price, optional HTTPS image URL and description, choose stock and visibility, and save. Edit and Delete publish updates to the same file. Changes are committed to `main`; GitHub Pages must be configured to deploy that branch, and publication can take time. If another admin changes the catalog at the same time, reconnect and reapply your edit rather than overwriting their changes. An image URL must be hosted separately; image uploading is not implemented.

The legacy browser-only admin settings, orders, coupons and builder were not migrated to the shared catalog. Existing browser-local product data is ignored by the new catalog. Git history retains earlier source and sample products. To run locally, start `python -m http.server 3000` and open `http://localhost:3000/`; the editor publishes to the real GitHub repository when connected, including from a local preview.
