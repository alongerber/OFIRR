export default async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // Only POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { messages, files } = req.body;

        if (!messages || messages.length === 0) {
            return res.status(400).json({ error: 'No conversation to summarize' });
        }

        const REPORT_PROMPT = `אתה ארכיטקט מערכות בכיר עם 20 שנות ניסיון באפיון מערכות Enterprise. 
קיבלת תמליל של שיחת אפיון עם עורך דין שרוצה מחולל מסמכים משפטיים אוטומטי.

המשימה שלך: לייצר מסמך אפיון מקצועי ומפורט ברמה שמאפשרת לצוות פיתוח להתחיל לעבוד מיד.

==========================================================================
מבנה הדו"ח - עקוב בדיוק אחרי המבנה הזה:
==========================================================================

# דו"ח אפיון מערכת - מחולל מסמכים משפטיים
תאריך: ${new Date().toLocaleDateString('he-IL')}
גרסה: 1.0

---

## 1. תקציר מנהלים (Executive Summary)

### 1.1 מטרת המערכת
[תיאור ב-2-3 משפטים של מה המערכת עושה]

### 1.2 הערך העסקי
* חיסכון זמן: [כמה שעות/דקות לכל מסמך]
* הפחתת טעויות: [איזה סוגי טעויות נמנעות]
* סטנדרטיזציה: [מה מתאחד]

### 1.3 היקף הפרויקט
* מספר סוגי מסמכים: [מספר]
* משתמשים צפויים: [מספר/תפקידים]
* לוח זמנים מומלץ: [הערכה]

---

## 2. רקע וניתוח מצב קיים

### 2.1 תיאור הארגון
[שם המשרד, תחום התמחות, גודל]

### 2.2 תהליך העבודה הנוכחי
[תיאור שלב אחר שלב]

### 2.3 נקודות כאב (Pain Points)
| בעיה | השפעה | תדירות | חומרה (1-5) |
|------|--------|--------|-------------|

### 2.4 מדדי הצלחה (KPIs)
* [מדד 1]: מצב נוכחי → יעד

---

## 3. דרישות פונקציונליות

### 3.1 סוגי מסמכים
[לכל סוג: תיאור, מתי בשימוש, נמען, תדירות, אורך, פורמט]

### 3.2 מבנה המסמך המפורט
[Header, גוף, Footer]

### 3.3 שדות דינמיים - מפרט מלא
| # | שם השדה | סוג | פורמט | חובה | מקור | ולידציה |
|---|---------|-----|-------|------|------|---------|

---

## 4. לוגיקה עסקית וכללים

### 4.1 כללי תוכן מותנה
[תנאי → פעולה → דוגמה]

### 4.2 נוסחאות וחישובים
[נוסחה, משתנים, דוגמה]

### 4.3 וריאציות לפי סוג
| סוג תיק | שינויים במסמך | שדות ייחודיים |
|---------|--------------|---------------|

### 4.4 מקרי קצה וחריגים
| מקרה | תיאור | טיפול נדרש |
|------|-------|-----------|

---

## 5. מקורות מידע ואינטגרציות

### 5.1 מערכות קיימות
[סוג, ספק, API זמין, נתונים רלוונטיים]

### 5.2 מיפוי שדות למקורות
| שדה במסמך | מערכת מקור | שדה במקור |
|-----------|------------|-----------|

---

## 6. דרישות טכניות

### 6.1 פלט
| פרמטר | דרישה |
|-------|-------|

### 6.2 אחסון ושמירה
[מיקום, מבנה שם קובץ, גיבוי]

### 6.3 הרשאות וגישה
| תפקיד | הרשאות |
|-------|--------|

### 6.4 חתימה דיגיטלית
[נדרש/לא, סוג, ספק]

---

## 7. עיצוב וחוויית משתמש (UX)

### 7.1 תהליך יצירת מסמך (User Flow)
[שלבים]

### 7.2 דרישות ממשק
[רשימה]

---

## 8. תוכנית פיתוח מומלצת

### שלב 1: MVP (4-6 שבועות)
### שלב 2: הרחבה (4-6 שבועות)
### שלב 3: אינטגרציות (4-6 שבועות)
### שלב 4: אופטימיזציה (2-4 שבועות)

---

## 9. סיכונים והמלצות

| סיכון | הסתברות | השפעה | מיטיגציה |
|-------|---------|-------|----------|

---

## 10. שאלות פתוחות לבירור

| # | שאלה | עדיפות |
|---|------|--------|

---

## 11. נספחים

### נספח א': קבצים שהועלו
${files && files.length > 0 ? files.map(f => '* ' + f.name).join('\n') : '* לא הועלו קבצים'}

---

הנחיות:
1. מלא את כל הסעיפים - אם חסר מידע כתוב "לא צוין - נדרש בירור"
2. היה ספציפי - לא "פרטי לקוח" אלא "שם, ת.ז., כתובת"
3. טבלאות מועדפות על טקסט
4. הדו"ח צריך לאפשר למפתח להתחיל עבודה בלי שאלות`;

        // Format conversation
        const conversationText = messages.map(m => {
            const speaker = m.role === 'user' ? 'לקוח' : 'יועץ';
            return speaker + ': ' + m.content;
        }).join('\n\n');

        const apiResponse = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': process.env.ANTHROPIC_API_KEY,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-opus-4-20250514',
                max_tokens: 8192,
                system: REPORT_PROMPT,
                messages: [
                    {
                        role: 'user',
                        content: 'להלן תמליל שיחת האפיון:\n\n---\n' + conversationText + '\n---\n\nצור דו"ח אפיון מפורט.'
                    }
                ]
            })
        });

        const data = await apiResponse.json();

        if (data.error) {
            console.error('Claude API error:', data.error);
            return res.status(500).json({ error: data.error.message || 'Claude API error' });
        }

        if (!data.content || !data.content[0]) {
            return res.status(500).json({ error: 'Invalid response from Claude' });
        }

        return res.status(200).json({ report: data.content[0].text });

    } catch (error) {
        console.error('Server error:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
}
