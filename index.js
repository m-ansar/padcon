const express = require('express');
const sql = require('mssql');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for bulk uploads

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: false, // Set to true if using Azure
        trustServerCertificate: true // Self-signed certs
    }
};

// Connect to DB
async function connectDB() {
    try {
        await sql.connect(dbConfig);
        console.log('Connected to SQL Server');
    } catch (err) {
        console.error('Database connection failed:', err);
    }
}

connectDB();

// --- Routes ---

// GET All Records
app.get('/api/doctors', async (req, res) => {
    try {
        const result = await sql.query`SELECT * FROM PADCON_TABLE`;
        // Map snake_case to camelCase for frontend if needed, OR handle mapping in frontend.
        // Given the previous code uses camelCase, let's map it here to keep frontend cleaner.
        const mapped = result.recordset.map(r => ({
            id: r.Id,
            prefix: r.prefix,
            doctorName: r.name,
            cnic: r.cnic_passport,
            pmdcNo: r.pmdc_no,
            phoneNo: r.contact,
            email: r.email,
            payment: r.payment,
            accompanyingPerson: r.accompanying_Person,
            padNumber: r.pad_number,
            institution: r.institution,
            areaCity: r.city,
            country: r.country,
            registrationFee: r.registration_fee_total,
            paymentProof: r.payment_proof,
            date: r.entry_date,
            sponsoredCompany: r.sponser_company,
            receivedBy: r.bag_recived_person_name,
            providedBy: r.bag_provided_by_name,
            recipientContact: r.r_b_p_contact,
            status: r.Status,
            lastEditedBy: 'System' // Placeholder or add column if needed
        }));
        res.json({ success: true, data: mapped });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// INSERT Record
app.post('/api/doctors', async (req, res) => {
    const d = req.body;
    try {
        const request = new sql.Request();
        request.input('prefix', sql.VarChar, d.prefix);
        request.input('name', sql.NVarChar, d.doctorName);
        request.input('cnic', sql.VarChar, d.cnic);
        request.input('pmdc', sql.VarChar, d.pmdcNo);
        request.input('contact', sql.VarChar, d.phoneNo);
        request.input('email', sql.VarChar, d.email);
        request.input('payment', sql.VarChar, d.payment);
        request.input('accPerson', sql.VarChar, d.accompanyingPerson);
        request.input('padNo', sql.VarChar, d.padNumber);
        request.input('inst', sql.VarChar, d.institution);
        request.input('city', sql.VarChar, d.areaCity);
        request.input('country', sql.VarChar, d.country);
        request.input('fee', sql.Decimal(12, 2), d.registrationFee);
        request.input('proof', sql.VarChar, d.paymentProof);
        request.input('date', sql.Date, d.date);
        request.input('sponsor', sql.VarChar, d.sponsoredCompany);
        request.input('receiver', sql.VarChar, d.receivedBy);
        request.input('recContact', sql.VarChar, d.recipientContact);
        request.input('status', sql.VarChar, d.status);

        await request.query`
      INSERT INTO PADCON_TABLE (
        prefix, name, cnic_passport, pmdc_no, contact, email, payment, 
        accompanying_Person, pad_number, institution, city, country, 
        registration_fee_total, payment_proof, entry_date, sponser_company, 
        bag_recived_person_name, r_b_p_contact, Status
      ) VALUES (
        @prefix, @name, @cnic, @pmdc, @contact, @email, @payment, 
        @accPerson, @padNo, @inst, @city, @country, 
        @fee, @proof, @date, @sponsor, 
        @receiver, @recContact, @status
      )
    `;
        res.json({ success: true, message: 'Record added' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// UPDATE Record
app.put('/api/doctors/:id', async (req, res) => {
    const id = req.params.id;
    const d = req.body;
    try {
        const request = new sql.Request();
        request.input('id', sql.Int, id);
        request.input('prefix', sql.VarChar, d.prefix);
        request.input('name', sql.NVarChar, d.doctorName);
        request.input('cnic', sql.VarChar, d.cnic);
        request.input('pmdc', sql.VarChar, d.pmdcNo);
        request.input('contact', sql.VarChar, d.phoneNo);
        request.input('email', sql.VarChar, d.email);
        request.input('payment', sql.VarChar, d.payment);
        request.input('accPerson', sql.VarChar, d.accompanyingPerson);
        request.input('padNo', sql.VarChar, d.padNumber);
        request.input('inst', sql.VarChar, d.institution);
        request.input('city', sql.VarChar, d.areaCity);
        request.input('country', sql.VarChar, d.country);
        request.input('fee', sql.Decimal(12, 2), d.registrationFee);
        request.input('proof', sql.VarChar, d.paymentProof);
        request.input('date', sql.Date, d.date);
        request.input('sponsor', sql.VarChar, d.sponsoredCompany);
        request.input('receiver', sql.VarChar, d.receivedBy);
        request.input('recContact', sql.VarChar, d.recipientContact);
        request.input('status', sql.VarChar, d.status);

        await request.query`
      UPDATE PADCON_TABLE SET 
        prefix=@prefix, name=@name, cnic_passport=@cnic, pmdc_no=@pmdc, 
        contact=@contact, email=@email, payment=@payment, 
        accompanying_Person=@accPerson, pad_number=@padNo, institution=@inst, 
        city=@city, country=@country, registration_fee_total=@fee, 
        payment_proof=@proof, entry_date=@date, sponser_company=@sponsor, 
        bag_recived_person_name=@receiver, r_b_p_contact=@recContact, Status=@status
      WHERE Id=@id
    `;
        res.json({ success: true, message: 'Record updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// DELETE Record
app.delete('/api/doctors/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const request = new sql.Request();
        request.input('id', sql.Int, id);
        await request.query`DELETE FROM PADCON_TABLE WHERE Id=@id`;
        res.json({ success: true, message: 'Record deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// BULK SYNC (Upsert Logic)
app.post('/api/sync', async (req, res) => {
    const data = req.body; // Array of records
    if (!Array.isArray(data) || data.length === 0) {
        return res.status(400).json({ success: false, message: 'No data provided' });
    }

    let updated = 0;
    let inserted = 0;

    try {
        // For bulk efficiency, we should probably use a Table-Valued Parameter or loop.
        // Given the scale might be small (<1000), a loop is acceptable for MVP but careful of connections.
        // Better: Use PREPARE statement or transactions.

        const transaction = new sql.Transaction();
        await transaction.begin();

        try {
            for (const d of data) {
                // Check if exists by PMDC or PAD Number? 
                // Requirements said "PMDC" for check in previous steps, keeping that logic.
                const request = new sql.Request(transaction);

                // Clean inputs & Handle Unique Constraints (Empty String != NULL in SQL Unique Index)
                const pmdc = d.pmdcNo ? d.pmdcNo.trim() : null;
                const padNo = d.padNumber ? d.padNumber.trim() : null;

                let exists = false;
                if (pmdc) {
                    const check = await request.input('checkPmdc', sql.VarChar, pmdc)
                        .query('SELECT Id FROM PADCON_TABLE WHERE pmdc_no = @checkPmdc');
                    if (check.recordset.length > 0) exists = true;
                } else if (padNo) {
                    const check = await request.input('checkPad', sql.VarChar, padNo)
                        .query('SELECT Id FROM PADCON_TABLE WHERE pad_number = @checkPad');
                    if (check.recordset.length > 0) exists = true;
                }

                // Using a new request for the actual operation to clear parameters
                const opRequest = new sql.Request(transaction);

                // Map inputs, including new 'providedBy' (bag_provided_by_name)
                // Note: The user schema had 'bag_provided_by_name' and 'bag_recived_person_name'
                // We map d.providedBy -> bag_provided_by_name
                // We map d.receivedBy -> bag_recived_person_name

                opRequest.input('prefix', sql.VarChar, d.prefix || null);
                opRequest.input('name', sql.NVarChar, d.doctorName || null);
                opRequest.input('cnic', sql.VarChar, d.cnic || null);
                opRequest.input('pmdc', sql.VarChar, pmdc); // Use nulled value
                opRequest.input('contact', sql.VarChar, d.phoneNo || null);
                opRequest.input('email', sql.VarChar, d.email || null);
                opRequest.input('payment', sql.VarChar, d.payment || null);
                opRequest.input('accPerson', sql.VarChar, d.accompanyingPerson || null);
                opRequest.input('padNo', sql.VarChar, padNo); // Use nulled value
                opRequest.input('inst', sql.VarChar, d.institution || null);
                opRequest.input('city', sql.VarChar, d.areaCity || null);
                opRequest.input('country', sql.VarChar, d.country || null);
                opRequest.input('fee', sql.Decimal(12, 2), d.registrationFee || 0);
                opRequest.input('proof', sql.VarChar, d.paymentProof || null);
                opRequest.input('date', sql.Date, d.date || new Date());
                opRequest.input('sponsor', sql.VarChar, d.sponsoredCompany || null);
                opRequest.input('receiver', sql.VarChar, d.receivedBy || null);
                opRequest.input('provider', sql.VarChar, d.providedBy || null); // New
                opRequest.input('recContact', sql.VarChar, d.recipientContact || null);
                opRequest.input('status', sql.VarChar, d.status || 'Pending');

                if (exists) {
                    // Determine update clause
                    let query = `
                      UPDATE PADCON_TABLE SET 
                        prefix=@prefix, name=@name, cnic_passport=@cnic, 
                        contact=@contact, email=@email, payment=@payment, 
                        accompanying_Person=@accPerson, institution=@inst, 
                        city=@city, country=@country, registration_fee_total=@fee, 
                        payment_proof=@proof, entry_date=@date, sponser_company=@sponsor, 
                        bag_recived_person_name=@receiver, bag_provided_by_name=@provider,
                        r_b_p_contact=@recContact, Status=@status
                    `;

                    if (padNo) query += `, pad_number=@padNo `;
                    if (pmdc) query += `, pmdc_no=@pmdc `;

                    if (pmdc) {
                        query += ` WHERE pmdc_no=@pmdc`;
                    } else {
                        query += ` WHERE pad_number=@padNo`;
                    }

                    await opRequest.query(query);
                    updated++;
                } else {
                    await opRequest.query`
                  INSERT INTO PADCON_TABLE (
                    prefix, name, cnic_passport, pmdc_no, contact, email, payment, 
                    accompanying_Person, pad_number, institution, city, country, 
                    registration_fee_total, payment_proof, entry_date, sponser_company, 
                    bag_recived_person_name, bag_provided_by_name, r_b_p_contact, Status
                  ) VALUES (
                    @prefix, @name, @cnic, @pmdc, @contact, @email, @payment, 
                    @accPerson, @padNo, @inst, @city, @country, 
                    @fee, @proof, @date, @sponsor, 
                    @receiver, @provider, @recContact, @status
                  )
                `;
                    inserted++;
                }
            }

            await transaction.commit();
            res.json({ success: true, message: `Sync Complete: ${updated} updated, ${inserted} inserted` });

        } catch (err) {
            await transaction.rollback();
            throw err;
        }

    } catch (err) {
        console.error("Sync Error", err);
        res.status(500).json({ success: false, message: "Sync Failed: " + err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
