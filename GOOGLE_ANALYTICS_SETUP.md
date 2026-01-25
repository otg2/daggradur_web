# Google Analytics Setup Instructions

## Step 1: Create a Google Analytics Account

1. Go to [https://analytics.google.com/](https://analytics.google.com/)
2. Click **"Start measuring"** or **"Get started"**
3. Sign in with your Google account (or create one if needed)

## Step 2: Create a Property

1. Click **"Create Property"** or **"Admin"** → **"Create Property"**
2. Enter your property name (e.g., "Daggráður Rjúpna")
3. Select your reporting time zone (e.g., "Reykjavik, Iceland")
4. Select your currency (e.g., "Icelandic Krona - ISK")
5. Click **"Next"**

## Step 3: Configure Business Information

1. Select your industry category (e.g., "Technology" or "Other")
2. Select your business size
3. Select how you plan to use Google Analytics (e.g., "Measure customer engagement with my site")
4. Click **"Create"**

## Step 4: Set Up a Data Stream

1. Select **"Web"** as your platform
2. Enter your website URL (e.g., `https://your-domain.vercel.app`)
3. Enter a stream name (e.g., "Daggráður Website")
4. Click **"Create stream"**

## Step 5: Get Your Measurement ID

1. After creating the stream, you'll see your **Measurement ID**
2. It will look like: `G-XXXXXXXXXX` (starts with "G-" followed by 10 characters)
3. Copy this Measurement ID

## Step 6: Add Measurement ID to Your Project

### For Local Development:

1. Create a `.env.local` file in the `web` directory:
   ```bash
   cd web
   touch .env.local
   ```

2. Add your Measurement ID to the file:
   ```
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```
   (Replace `G-XXXXXXXXXX` with your actual Measurement ID)

3. Restart your development server:
   ```bash
   npm run dev
   ```

### For Vercel Deployment:

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add a new environment variable:
   - **Name**: `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   - **Value**: `G-XXXXXXXXXX` (your Measurement ID)
   - **Environment**: Production, Preview, and Development (select all)
4. Click **"Save"**
5. Redeploy your application (or it will auto-deploy on next push)

## Step 7: Verify It's Working

1. Visit your website
2. Open Google Analytics dashboard
3. Go to **Reports** → **Realtime**
4. You should see your visit appear within a few seconds

## Notes

- The Google Analytics script only loads when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set
- If the environment variable is not set, the component will not load (no errors)
- The script uses Next.js `Script` component with `afterInteractive` strategy for optimal performance
- Page views are automatically tracked

## Troubleshooting

- **No data appearing**: Wait 24-48 hours for data to appear in standard reports (Realtime should work immediately)
- **Script not loading**: Check browser console for errors and verify the Measurement ID is correct
- **Environment variable not working**: Make sure the variable name is exactly `NEXT_PUBLIC_GA_MEASUREMENT_ID` (case-sensitive)

