import test from 'node:test';
import assert from 'node:assert/strict';
import {emailConfigured,sendEmail} from '../mailer.js';

const env={SMTP_HOST:'smtp.example.test',EMAIL_USER:'sender@example.test',EMAIL_PASS:'test',REPORT_TO:'student@example.test'};
test('mailer requires credentials and a configured recipient',async()=>{
  assert.equal(emailConfigured({}),false);
  assert.equal(emailConfigured(env),true);
  await assert.rejects(()=>sendEmail('Report','Test',{}),/not configured/);
});
test('mailer sends the report only to the configured recipient',async()=>{
  let options,message,closed=false;
  await sendEmail('December','Amount: ₹120',env,opts=>{
    options=opts;
    return {sendMail:async msg=>{message=msg;return {accepted:[env.REPORT_TO]};},close(){closed=true;}};
  });
  assert.equal(options.auth.user,env.EMAIL_USER);
  assert.equal(message.to,env.REPORT_TO);
  assert.equal(message.subject,'December');
  assert.equal(message.text,'Amount: ₹120');
  assert.equal(closed,true);
});
test('mailer rejects an unaccepted message',async()=>{
  await assert.rejects(()=>sendEmail('Report','Test',env,()=>({sendMail:async()=>({accepted:[]})})),/did not accept/);
});
