import React,{useEffect,useState} from 'react';import{createRoot}from'react-dom/client';import{createClient}from'@supabase/supabase-js';import './style.css';import {attendancePercentage} from './logic.mjs';
const env=import.meta.env;const db=env.VITE_SUPABASE_URL&&env.VITE_SUPABASE_ANON_KEY?createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_ANON_KEY):null;
type Row=Record<string,any>;type Lang='en'|'bn';const words:Record<string,string>={Home:'হোম',About:'পরিচিতি',Teaching:'পাঠদান',Achievements:'অর্জন',Contact:'যোগাযোগ','Book Your Tuition':'টিউশনের জন্য যোগাযোগ করুন','Afran Islam Torun':'আফরান ইসলাম তরুণ','Civil Engineering, CUET':'পুরকৌশল, চুয়েট','Building strong foundations through quality education.':'মানসম্মত শিক্ষায় মজবুত ভিত্তি গড়ি।','Available for both online and offline classes.':'অনলাইন ও অফলাইন উভয় মাধ্যমে পাঠদান।','Class 9–10':'নবম–দশম শ্রেণি',HSC:'এইচএসসি',Physics:'পদার্থবিজ্ঞান',Chemistry:'রসায়ন',Mathematics:'গণিত','Current institution':'বর্তমান শিক্ষাপ্রতিষ্ঠান','Admission selection':'ভর্তির জন্য নির্বাচিত','Call now':'ফোন করুন','Facebook profile':'ফেসবুক প্রোফাইল','Send inquiry':'যোগাযোগ করুন','Admin login':'অ্যাডমিন লগইন',Overview:'সংক্ষিপ্ত বিবরণ',Students:'শিক্ষার্থী',Attendance:'উপস্থিতি',Schedule:'সময়সূচি',History:'ইতিহাস',Settings:'সেটিংস',Logout:'লগআউট',Username:'ব্যবহারকারীর নাম',Password:'পাসওয়ার্ড',Login:'লগইন',Save:'সংরক্ষণ',Cancel:'বাতিল',Edit:'সম্পাদনা',Details:'বিস্তারিত',Search:'খুঁজুন',All:'সব',active:'সক্রিয়',inactive:'নিষ্ক্রিয়',present:'উপস্থিত',absent:'অনুপস্থিত',late:'বিলম্বিত',online:'অনলাইন',offline:'অফলাইন',name:'নাম',phone:'ফোন',institution:'প্রতিষ্ঠান',level:'শ্রেণি',subjects:'বিষয়',guardian:'অভিভাবকের ফোন',fee:'মাসিক ফি',joined:'যোগদানের তারিখ',notes:'মন্তব্য',status:'অবস্থা',day:'তারিখ',student_id:'শিক্ষার্থী',start_time:'শুরুর সময়',subject:'বিষয়',location:'স্থান',mode:'মাধ্যম','Add student':'শিক্ষার্থী যোগ করুন','Add schedule':'সময়সূচি যোগ করুন','Export CSV':'সিএসভি রপ্তানি','No records':'কোনো রেকর্ড নেই','Loading…':'লোড হচ্ছে…','Saved':'সংরক্ষিত','Delete':'মুছুন','Trash':'ট্র্যাশ','Restore':'পুনরুদ্ধার','Permanently delete':'স্থায়ীভাবে মুছুন','Confirm action?':'নিশ্চিত করবেন?', 'Total students':'মোট শিক্ষার্থী','Active students':'সক্রিয় শিক্ষার্থী','Total classes':'মোট ক্লাস','Today’s tuitions':'আজকের টিউশন','Today’s present':'আজ উপস্থিত','Today’s absent':'আজ অনুপস্থিত','Average attendance':'গড় উপস্থিতি','Monthly report':'মাসিক প্রতিবেদন','Overall report':'সামগ্রিক প্রতিবেদন','Change password':'পাসওয়ার্ড পরিবর্তন','New password':'নতুন পাসওয়ার্ড','Daily':'দৈনিক','Weekly':'সাপ্তাহিক','Monthly':'মাসিক','Upcoming':'আসন্ন','Started':'শুরু হয়েছে','Invalid login':'ভুল লগইন','Database not configured':'ডেটাবেস কনফিগার করা হয়নি','An error occurred':'একটি ত্রুটি ঘটেছে','Select':'নির্বাচন করুন','Sort by name':'নাম অনুযায়ী সাজান','Audit trail':'অডিট রেকর্ড','Previous':'আগের তথ্য','New':'নতুন তথ্য','Action':'কার্যক্রম','Date':'তারিখ','Record':'রেকর্ড','All rights reserved.':'সর্বস্বত্ব সংরক্ষিত।','Poshu Hospital Road, Gafargaon, Mymensingh, Bangladesh':'পশু হাসপাতাল রোড, গফরগাঁও, ময়মনসিংহ, বাংলাদেশ','A focused approach to science and mathematics.':'বিজ্ঞান ও গণিতে মনোযোগী পাঠদান।','I study Civil Engineering at CUET and am committed to helping students understand Physics, Chemistry and Mathematics through clear, structured learning.':'আমি চুয়েটে পুরকৌশল অধ্যয়ন করছি। সুস্পষ্ট ও ধারাবাহিক পাঠদানের মাধ্যমে শিক্ষার্থীদের পদার্থবিজ্ঞান, রসায়ন ও গণিত বুঝতে সহায়তা করতে প্রতিশ্রুতিবদ্ধ।','Selected for admission at KUET, MIST and BUTEX.':'কুয়েট, এমআইএসটি ও বুটেক্সে ভর্তির জন্য নির্বাচিত।','Education / 01':'শিক্ষা / ০১','Academic journey / 02':'শিক্ষাজীবন / ০২','Subjects / 03':'বিষয় / ০৩','Get in touch / 04':'যোগাযোগ / ০৪',INSERT:'যোগ',UPDATE:'পরিবর্তন',DELETE:'মুছে ফেলা',students:'শিক্ষার্থী',attendance:'উপস্থিতি',schedules:'সময়সূচি',trash:'ট্র্যাশে পাঠানো',restore:'পুনরুদ্ধার',purge:'স্থায়ীভাবে মোছা','9':'৯','10':'১০',
'Explore Classes':'ক্লাসগুলো দেখুন','HSC 1st Year':'এইচএসসি প্রথম বর্ষ','HSC 2nd Year':'এইচএসসি দ্বিতীয় বর্ষ',
'Build a strong foundation.':'মজবুত ভিত্তি গড়ে তুলুন।','Choose your class.':'আপনার ক্লাস বেছে নিন।',
'Clarity in learning.':'শেখায় স্বচ্ছতা।','Confidence in progress.':'অগ্রগতিতে আত্মবিশ্বাস।',
'Academic milestones.':'শিক্ষাগত অর্জন।',"Let's talk about":'চলুন কথা বলি','your next step.':'আপনার পরবর্তী ধাপ নিয়ে।',
'Get in touch to discuss tuition availability.':'টিউশনের সুযোগ ও সময় জানতে যোগাযোগ করুন।',
'CALL DIRECTLY':'সরাসরি ফোন করুন','FACEBOOK':'ফেসবুক','WHATSAPP':'হোয়াটসঅ্যাপ','LOCATION':'ঠিকানা',
'Speak with Afran':'আফরানের সঙ্গে কথা বলুন','Connect on Facebook':'ফেসবুকে যুক্ত হোন','Visit profile':'প্রোফাইল দেখুন',
'Send an inquiry':'জিজ্ঞাসা পাঠান','Message Afran':'আফরানকে মেসেজ করুন','Poshu Hospital Road':'পশু হাসপাতাল রোড',
'Gafargaon, Mymensingh':'গফরগাঁও, ময়মনসিংহ','Full Name':'পূর্ণ নাম','Phone Number':'ফোন নম্বর',
'Institution':'প্রতিষ্ঠান','Class':'শ্রেণি','Subjects':'বিষয়','Guardian Phone':'অভিভাবকের ফোন',
'Monthly Tuition Fee':'মাসিক টিউশন ফি','Joining Date':'ভর্তির তারিখ',
'Start Time':'শুরুর সময়','Student':'শিক্ষার্থী','Subject':'বিষয়','Location':'স্থান','Mode':'মাধ্যম','Notes':'মন্তব্য','Status':'অবস্থা'};
Object.assign(words,{
  'Classes':'ক্লাসসমূহ','Our Classes':'আমাদের ক্লাসসমূহ','Book a Class':'ক্লাস বুক করুন','View Classes':'ক্লাস দেখুন',
  'Building strong foundations through quality education':'মানসম্মত শিক্ষায় মজবুত ভিত্তি গড়ে তুলি',
  'A dedicated tuition service for school, college and admission preparation.':'স্কুল, কলেজ ও ভর্তি প্রস্তুতির জন্য নিবেদিত টিউশন সেবা।',
  'Online and offline classes available':'অনলাইন ও অফলাইন ক্লাসের ব্যবস্থা আছে','Class 9':'নবম শ্রেণি','Class 10':'দশম শ্রেণি',
  'HSC 1st Year':'এইচএসসি প্রথম বর্ষ','HSC 2nd Year':'এইচএসসি দ্বিতীয় বর্ষ','Admission':'ভর্তি প্রস্তুতি',
  'Phone':'ফোন','Facebook':'ফেসবুক','WhatsApp':'হোয়াটসঅ্যাপ','Location':'ঠিকানা','Online & Offline':'অনলাইন ও অফলাইন',
  'Get in touch for tuition information.':'টিউশন সংক্রান্ত তথ্যের জন্য যোগাযোগ করুন।',
  'Available for both online and offline classes.':'অনলাইন ও অফলাইন উভয় মাধ্যমে ক্লাসের ব্যবস্থা আছে।',
  'Teacher profile':'শিক্ষকের পরিচিতি','Academic achievements':'শিক্ষাগত অর্জন','Class options':'ক্লাসসমূহ',
  'Study modes':'পাঠদানের মাধ্যম','Torun’s Tuition Point':'Torun’s Tuition Point','Get in touch':'যোগাযোগ করুন','Structured support for school, college and admission preparation.':'স্কুল, কলেজ ও ভর্তি প্রস্তুতির জন্য সহায়ক পাঠদান।','Class 9 & Class 10':'নবম ও দশম শ্রেণি','HSC 1st & 2nd Year':'এইচএসসি প্রথম ও দ্বিতীয় বর্ষ','SCHOOL':'স্কুল','COLLEGE':'কলেজ','ADMISSION':'ভর্তি প্রস্তুতি','TEACHER PROFILE':'শিক্ষকের পরিচিতি',
  'Salary Tracker':'বেতন ট্র্যাকার','Year':'বছর','Monthly Fee':'মাসিক ফি',
  'Paid':'পরিশোধিত','Unpaid':'বকেয়া','Paid Months':'পরিশোধিত মাস',
  'Unpaid Months':'বকেয়া মাস','Total Collected':'মোট আদায়','Not started':'শুরু হয়নি',
  'January':'জানুয়ারি','February':'ফেব্রুয়ারি','March':'মার্চ','April':'এপ্রিল',
  'May':'মে','June':'জুন','July':'জুলাই','August':'আগস্ট',
  'September':'সেপ্টেম্বর','October':'অক্টোবর','November':'নভেম্বর','December':'ডিসেম্বর',
  'Daily Teaching Hours':'দৈনিক পাঠদানের সময়','Teaching Hours':'পাঠদানের সময়',
  'Total Hours':'মোট ঘণ্টা','Recorded Hours':'রেকর্ডকৃত সময়','Hours by period':'সময় অনুযায়ী পাঠদান',
  'Date':'তারিখ','End Time':'শেষের সময়','Start Time':'শুরুর সময়','Duration':'সময়কাল',
  'No end time':'শেষের সময় দেওয়া হয়নি','Scheduled':'নির্ধারিত','Completed':'সম্পন্ন',
  'Monthly Class Target':'মাসিক ক্লাসের লক্ষ্য','Required Days':'নির্ধারিত দিন',
  'Completed Days':'সম্পন্ন ক্লাস','Completion':'সম্পন্নের হার','Month Completed':'মাসের লক্ষ্য পূরণ',
  'Set monthly target':'মাসিক লক্ষ্য নির্ধারণ','Target saved':'লক্ষ্য সংরক্ষিত হয়েছে',
  'Archive student? Past attendance, schedules and salary history will be preserved.':'শিক্ষার্থীকে তালিকা থেকে সরাবেন? আগের উপস্থিতি, সময়সূচি ও বেতনের ইতিহাস সংরক্ষিত থাকবে।',
  'Student archived':'শিক্ষার্থী আর্কাইভ করা হয়েছে','Student restored':'শিক্ষার্থী পুনরায় সক্রিয় করা হয়েছে',
  'Archive':'আর্কাইভ','Archived':'আর্কাইভ করা','Restore student':'শিক্ষার্থী ফিরিয়ে আনুন',
  'Monthly Income':'মাসিক আয়','Income by month':'মাসভিত্তিক আয়','Annual Income':'বার্ষিক আয়','Month':'মাস','Total Income':'মোট আয়','Paid Students':'পরিশোধিত শিক্ষার্থী','Daily Records':'দৈনিক রেকর্ড','Recorded Classes':'রেকর্ডকৃত ক্লাস','Pending Sessions':'বাকি সেশন','Only schedules with an End Time that has passed are included in recorded teaching hours. Schedules without an End Time remain saved but are not counted.':'শুধু শেষের সময় পার হওয়া ক্লাসের সময় মোট পাঠদানের হিসাবে যোগ হবে। শেষের সময় না থাকলে সেটি সংরক্ষিত থাকবে, তবে ঘণ্টা গণনা হবে না।','Set each student’s required teaching days for this month. If blank, the student profile default is used.':'এই মাসে প্রত্যেক শিক্ষার্থীর কতদিন ক্লাস হবে তা নির্ধারণ করুন। ফাঁকা রাখলে শিক্ষার্থী প্রোফাইলের ডিফল্ট লক্ষ্য ব্যবহার হবে।',
  'Enter amount received for this month':'এই মাসে পাওয়া টাকার পরিমাণ লিখুন',
  'Set a monthly fee or enter the amount received.':'মাসিক ফি নির্ধারণ করুন অথবা পাওয়া টাকার পরিমাণ লিখুন।',
  'Fee not set':'ফি নির্ধারণ করা হয়নি','Hours':'ঘণ্টা','Minutes':'মিনিট',
  'Week 1':'সপ্তাহ ১','Week 2':'সপ্তাহ ২','Week 3':'সপ্তাহ ৩','Week 4':'সপ্তাহ ৪','Week 5':'সপ্তাহ ৫','Week 6':'সপ্তাহ ৬',
  'Sat':'শনি','Sun':'রবি','Mon':'সোম','Tue':'মঙ্গল','Wed':'বুধ','Thu':'বৃহস্পতি','Fri':'শুক্র',
  'Monthly Progress':'মাসিক অগ্রগতি','Target':'লক্ষ্য','Not set':'নির্ধারিত নয়',
  'Mark paid':'পরিশোধিত চিহ্নিত করুন','Mark unpaid':'বকেয়া চিহ্নিত করুন','Mark this month unpaid? The amount will be removed from income totals.':'এই মাসের বেতন বকেয়া করবেন? আয় থেকে এই টাকার পরিমাণ বাদ যাবে।','End Time must be later than Start Time':'শেষের সময় শুরুর সময়ের পরে হতে হবে।',
  'Starting Date':'শুরুর তারিখ','Attendance Date':'উপস্থিতির তারিখ',
  'Monthly Tuition Progress':'মাসিক টিউশন অগ্রগতি','Remaining Days':'বাকি দিন',
  'Initialize from 0':'আবার ০ থেকে শুরু করুন','Record salary first':'আগে বেতন রেকর্ড করুন',
  'This month is complete and payment is recorded. Start a new cycle from tomorrow? Previous attendance history will be kept.':'এই মাসের লক্ষ্য পূরণ হয়েছে এবং পেমেন্ট রেকর্ড করা হয়েছে। আগের উপস্থিতির ইতিহাস রেখে আগামীকাল থেকে নতুন চক্র শুরু করবেন?',
  'Record this month’s tuition payment in Salary Tracker before starting a new cycle.':'নতুন চক্র শুরু করার আগে Salary Tracker-এ এই মাসের টিউশন ফি Paid হিসেবে রেকর্ড করুন।',
  'Tuition completed — salary due':'টিউশন সম্পন্ন — বেতন সংগ্রহ বাকি',
  'These students have completed their monthly teaching target. Please record their tuition payment.':'এই শিক্ষার্থীদের মাসিক ক্লাসের লক্ষ্য পূরণ হয়েছে। অনুগ্রহ করে টিউশন ফি সংগ্রহ ও রেকর্ড করুন।',
  'Track remaining teaching days for each student and complete their monthly tuition target.':'প্রত্যেক শিক্ষার্থীর বাকি ক্লাসের দিন ও মাসিক টিউশন লক্ষ্য এখানে দেখুন।',
  'Date format':'মাস/দিন/বছর','Personal Files':'ব্যক্তিগত ফাইল','Upload a file':'ফাইল আপলোড করুন','Display name':'প্রদর্শিত নাম','Choose file':'ফাইল নির্বাচন করুন','No files uploaded yet':'এখনও কোনো ফাইল আপলোড করা হয়নি','Original file':'মূল ফাইল','File size':'ফাইলের আকার','Uploaded':'আপলোড হয়েছে','Download':'ডাউনলোড','File name':'ফাইলের নাম','Only you as admin can access these files.':'শুধু অ্যাডমিন হিসেবে আপনি এই ফাইলগুলো দেখতে পারবেন।','Current students':'বর্তমান শিক্ষার্থী','Students by subject':'বিষয় অনুযায়ী শিক্ষার্থী','Students by class':'শ্রেণি অনুযায়ী শিক্ষার্থী','No students in this group':'এই বিভাগে কোনো শিক্ষার্থী নেই','Not assigned':'শ্রেণি নির্ধারিত নয়','Select student first':'আগে শিক্ষার্থী নির্বাচন করুন','Select subject':'বিষয় নির্বাচন করুন','No saved subjects':'কোনো সংরক্ষিত বিষয় নেই','Class is filled from the student profile.':'শিক্ষার্থীর প্রোফাইল থেকে শ্রেণি নেওয়া হয়েছে।','Choose from the student’s saved subjects.':'শিক্ষার্থীর সংরক্ষিত বিষয় থেকে নির্বাচন করুন।','Mark attendance':'উপস্থিতি চিহ্নিত করুন','Marked':'চিহ্নিত হয়েছে','Upload':'আপলোড','Delete file':'ফাইল মুছুন','Are you sure you want to delete this file?':'আপনি কি নিশ্চিত এই ফাইলটি মুছতে চান?','File uploaded':'ফাইল আপলোড হয়েছে','File deleted':'ফাইল মুছে ফেলা হয়েছে','Select a file and enter a display name.':'একটি ফাইল নির্বাচন করে প্রদর্শিত নাম লিখুন।','Maximum file size is 50 MB.':'সর্বোচ্চ ফাইলের আকার ৫০ এমবি।','Maximum file size is 50 MB on the current Supabase Free plan.':'বর্তমান Supabase Free প্ল্যানে সর্বোচ্চ ফাইল ৫০ এমবি।','Maximum file size is 50 MB on the current Supabase Free plan. A larger limit requires a plan upgrade.':'বর্তমান Supabase Free প্ল্যানে সর্বোচ্চ ফাইল ৫০ এমবি। এর বেশি করতে প্ল্যান আপগ্রেড করতে হবে।','Developed by':'ডেভেলপ করেছেন','Attendance saved':'উপস্থিতি সংরক্ষিত হয়েছে','Attendance unmarked':'উপস্থিতির চিহ্ন সরানো হয়েছে','Cycle':'চক্র','Delete All History':'সব History মুছে ফেলুন','Type DELETE ALL HISTORY to permanently clear History and Audit Trail.':'History ও Audit Trail স্থায়ীভাবে মুছতে DELETE ALL HISTORY লিখুন।','All history permanently deleted':'সব History স্থায়ীভাবে মুছে ফেলা হয়েছে','Click to record payment':'Payment রেকর্ড করতে ক্লিক করুন','Blank months are available to record a payment.':'ফাঁকা মাসের ঘরে ক্লিক করে Payment রেকর্ড করতে পারবেন।','Remove this payment mark? The amount will be removed from income totals.':'এই Payment চিহ্ন সরাবেন? টাকাটি মোট আয় থেকে বাদ যাবে।',
  'Preview':'প্রিভিউ','Open in New Tab':'নতুন ট্যাবে খুলুন','Preview file':'ফাইল প্রিভিউ',
  'Preview is not available for this file type. You can try opening it in a new tab or download it.':'এই ফাইলের প্রিভিউ সমর্থিত নয়। নতুন ট্যাবে খুলে দেখুন অথবা ডাউনলোড করুন।',
  'Office files are previewed using Microsoft Office Online. A temporary secure link is shared with the viewer for 10 minutes.':'Office ফাইল Microsoft Office Online দিয়ে দেখা হয়। ১০ মিনিটের জন্য একটি নিরাপদ অস্থায়ী লিংক Viewer-কে দেওয়া হয়।',
  'Remove from Salary Tracker':'Salary Tracker থেকে সরান','Restore to Salary Tracker':'Salary Tracker-এ ফিরিয়ে আনুন',
  'Hidden students':'লুকানো শিক্ষার্থী','Show hidden students':'লুকানো শিক্ষার্থী দেখুন','Hide student':'শিক্ষার্থী লুকান',
  'Income Adjustments':'আয়ের সংশোধন','Add adjustment':'সংশোধন যোগ করুন','Edit adjustment':'সংশোধন সম্পাদনা',
  'Adjustment amount':'সংশোধনের পরিমাণ','Reason / Note':'কারণ / নোট','Tuition Income':'টিউশন আয়',
  'Adjustment':'সংশোধন','Delete this income adjustment? The monthly total will be recalculated.':'এই আয় সংশোধন মুছবেন? মাসিক মোট আবার হিসাব হবে।',
  'Remove this student from Salary Tracker? Previous paid income will remain in totals.':'এই শিক্ষার্থীকে Salary Tracker থেকে সরাবেন? আগের পরিশোধিত আয় মোট হিসাবে থাকবে।',
  'Restore this student to Salary Tracker?':'এই শিক্ষার্থীকে Salary Tracker-এ ফিরিয়ে আনবেন?',
  'Student removed from Salary Tracker':'শিক্ষার্থী Salary Tracker থেকে সরানো হয়েছে',
  'Student restored to Salary Tracker':'শিক্ষার্থী Salary Tracker-এ ফিরিয়ে আনা হয়েছে',
  'Permanently Remove':'স্থায়ীভাবে সরান',
  'Type REMOVE to permanently remove this student from the Salary Tracker hidden list. Their student profile, attendance, schedules and previous paid income will remain unchanged.':'Salary Tracker-এর Hidden List থেকে স্থায়ীভাবে সরাতে REMOVE লিখুন। Student Profile, Attendance, Schedule ও আগের Paid Income অপরিবর্তিত থাকবে।',
  'Student removed from the Salary Tracker hidden list. Other records are unchanged.':'শিক্ষার্থীকে Salary Tracker-এর Hidden List থেকে সরানো হয়েছে। অন্য কোনো তথ্য পরিবর্তন হয়নি।',

  'Income adjustment saved':'আয়ের সংশোধন সংরক্ষিত হয়েছে','Income adjustment deleted':'আয়ের সংশোধন মুছে ফেলা হয়েছে',
  'Adjustment amount must be a non-zero number':'সংশোধনের পরিমাণ শূন্য ছাড়া অন্য সংখ্যা হতে হবে',
  'Enter a reason for this adjustment':'সংশোধনের কারণ লিখুন','Delete adjustment':'সংশোধন মুছুন',
  'Text preview is limited to 5 MB. Use Open in New Tab or Download.':'টেক্সট প্রিভিউ ৫ এমবি পর্যন্ত। নতুন ট্যাবে খুলুন অথবা ডাউনলোড করুন।',
  'Could not create a secure preview link.':'নিরাপদ প্রিভিউ লিংক তৈরি করা যায়নি।','Could not load the text preview.':'টেক্সট প্রিভিউ লোড করা যায়নি।',
  'Preview could not be opened.':'প্রিভিউ খোলা যায়নি।','Income correction':'আয়ের সংশোধন','Export Adjustments':'সংশোধন রপ্তানি','Add a positive or negative correction. The original student payment records remain unchanged.':'ইতিবাচক বা ঋণাত্মক সংশোধন যোগ করুন। শিক্ষার্থীর মূল পেমেন্ট রেকর্ড অপরিবর্তিত থাকবে।','Saved adjustments':'সংরক্ষিত সংশোধন','No adjustments for this year':'এই বছরে কোনো সংশোধন নেই','Explain why this correction is needed':'এই সংশোধনের কারণ লিখুন','Save changes':'পরিবর্তন সংরক্ষণ করুন','Previous paid income remains included in totals.':'আগের পরিশোধিত আয় মোট হিসাবে থাকবে।'
,

  'Teaching Resources':'পাঠদানের রিসোর্স','Teaching tools for your lessons':'তোমার পাঠদানের জন্য প্রয়োজনীয় টুলস',
  'A curated collection of interactive tools, simulators and visual resources. Open any tool in a new tab when you need it during a lesson.':'ইন্টারঅ্যাকটিভ টুল, সিমুলেটর ও ভিজ্যুয়াল রিসোর্সের একটি সংগ্রহ। ক্লাসের প্রয়োজনে যেকোনো টুল নতুন ট্যাবে খুলে ব্যবহার করো।',
  'All Tools':'সব টুল','Physics':'পদার্থবিজ্ঞান','Electronics':'ইলেকট্রনিক্স','Mathematics':'গণিত','Chemistry':'রসায়ন','Biology':'জীববিজ্ঞান','Visual Teaching':'ভিজ্যুয়াল পাঠদান',
  'Open Tool':'টুল খুলুন','Best for':'যে কাজে উপযোগী','No matching tools':'কোনো মিল পাওয়া যায়নি',
  'Interactive Physics Applets':'ইন্টারঅ্যাকটিভ পদার্থবিজ্ঞানের অ্যাপলেট',
  'Electronics & Circuit Experiments':'ইলেকট্রনিক্স ও সার্কিট পরীক্ষা',
  'Dynamic Mathematics Tools':'ডাইনামিক গণিতের টুল',
  'Graphing Calculator':'গ্রাফ আঁকার ক্যালকুলেটর',
  'Computational Knowledge Engine':'গণনা ও জ্ঞানভিত্তিক ইঞ্জিন',
  'Digital Whiteboard & Diagrams':'ডিজিটাল হোয়াইটবোর্ড ও ডায়াগ্রাম',
  'Interactive 3D Human Anatomy':'মানবদেহের ইন্টারঅ্যাকটিভ 3D অ্যানাটমি',
  'Interactive Science & Math Simulations':'বিজ্ঞান ও গণিতের ইন্টারঅ্যাকটিভ সিমুলেশন',
  'Interactive Periodic Table':'ইন্টারঅ্যাকটিভ পর্যায় সারণি',
  'Interactive physics applets for demonstrating mechanics, forces, motion, waves, electrodynamics, optics, thermodynamics and modern physics. Change variables and show students how physical systems behave.':'মেকানিক্স, বল, গতি, তরঙ্গ, তড়িৎচুম্বকত্ব, আলোকবিজ্ঞান, তাপগতিবিদ্যা ও আধুনিক পদার্থবিজ্ঞান বোঝাতে ইন্টারঅ্যাকটিভ অ্যাপলেট। বিভিন্ন মান পরিবর্তন করে শিক্ষার্থীদের ভৌত ব্যবস্থার আচরণ দেখাতে পারবে।',
  'Build and modify electronic circuits, switch components on or off, and watch animated current and voltage behaviour. Useful for explaining circuit diagrams, Ohm’s law, resistors and LRC circuits.':'ইলেকট্রনিক সার্কিট তৈরি ও পরিবর্তন করো, সুইচ অন-অফ করো এবং কারেন্ট ও ভোল্টেজের অ্যানিমেশন দেখো। সার্কিট ডায়াগ্রাম, ওহমের সূত্র, রেজিস্টর ও LRC সার্কিট বোঝাতে উপযোগী।',
  'Explore algebra, geometry, functions, graphs, measurements, probability, statistics and 3D mathematics. Create dynamic constructions to demonstrate how mathematical relationships change.':'বীজগণিত, জ্যামিতি, ফাংশন, গ্রাফ, পরিমাপ, সম্ভাবনা, পরিসংখ্যান ও 3D গণিত শেখার টুল। ডাইনামিক নির্মাণের মাধ্যমে গাণিতিক সম্পর্কের পরিবর্তন দেখাতে পারবে।',
  'Plot points, equations and curves; create tables; inspect intercepts and intersections; and use sliders to show how changing a parameter affects a graph.':'বিন্দু, সমীকরণ ও বক্ররেখার গ্রাফ আঁকো; টেবিল তৈরি করো; ছেদবিন্দু দেখো এবং Slider দিয়ে কোনো প্যারামিটার বদলালে গ্রাফ কীভাবে পরিবর্তিত হয় তা বোঝাও।',
  'Enter natural-language questions or mathematical expressions to calculate and explore algebra, calculus, statistics, physics, chemistry, units and plots. Helpful for checking calculations and investigating problems.':'সাধারণ ভাষায় প্রশ্ন বা গাণিতিক এক্সপ্রেশন লিখে বীজগণিত, ক্যালকুলাস, পরিসংখ্যান, পদার্থবিজ্ঞান, রসায়ন, একক ও গ্রাফ নিয়ে হিসাব ও অনুসন্ধান করো। গণনা যাচাই ও সমস্যা বিশ্লেষণে সহায়ক।',
  'Sketch hand-drawn style diagrams, flowcharts, concept maps and lesson explanations on a flexible whiteboard. Useful for breaking down a difficult topic visually or planning a lesson.':'হাতে আঁকা স্টাইলে ডায়াগ্রাম, ফ্লোচার্ট, কনসেপ্ট ম্যাপ ও পাঠের ব্যাখ্যা তৈরি করো। কঠিন বিষয়কে ছবির মাধ্যমে বোঝানো বা লেসন পরিকল্পনায় কাজে লাগে।',
  'Explore interactive 3D models of human anatomy, body systems, physiology, conditions and treatments. Rotate and inspect structures to make biological and health-science topics easier to explain.':'মানবদেহের অ্যানাটমি, অঙ্গতন্ত্র, ফিজিওলজি, রোগাবস্থা ও চিকিৎসার ইন্টারঅ্যাকটিভ 3D মডেল দেখো। মডেল ঘুরিয়ে বিভিন্ন গঠন পরীক্ষা করে জীববিজ্ঞান ও স্বাস্থ্যবিজ্ঞানের বিষয় বোঝাও।',
  'Use free, research-based interactive simulations across physics, chemistry, biology, earth and space science, and mathematics. Students can change variables, experiment and observe results.':'পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান, পৃথিবী ও মহাকাশবিজ্ঞান এবং গণিতের গবেষণাভিত্তিক ফ্রি সিমুলেশন ব্যবহার করো। শিক্ষার্থীরা মান পরিবর্তন করে পরীক্ষা চালাতে ও ফলাফল পর্যবেক্ষণ করতে পারবে।',
  'Explore the periodic table with element information and interactive views of properties, electron configurations, isotopes and compounds. Useful for comparing elements and teaching periodic trends.':'মৌলের তথ্য, ধর্ম, ইলেকট্রন বিন্যাস, আইসোটোপ ও যৌগের ইন্টারঅ্যাকটিভ ভিউসহ পর্যায় সারণি দেখো। মৌল তুলনা ও পর্যায়বৃত্ত ধর্ম শেখাতে উপযোগী।'
,

  'Search resources':'রিসোর্স খুঁজুন','Filter resources':'রিসোর্স ফিল্টার করুন','Tools':'টুল','Try another subject or search term.':'অন্য বিষয় বা শব্দ দিয়ে খুঁজে দেখুন।'
,

  'Reset Entire Website':'সম্পূর্ণ ওয়েবসাইট রিসেট',
  'This clears all operational records and uploaded Personal Files. Your admin account, password, website design, branding and Teaching Resources will remain.':'এতে সব কার্যক্রমের তথ্য ও আপলোড করা Personal Files মুছে যাবে। Admin Account, Password, Website Design, Branding ও Teaching Resources থাকবে।',
  'Will be cleared':'যা মুছে যাবে','Will remain':'যা থাকবে',
  'Students, Attendance, Schedules, Teaching Hours, Salary Tracker, Income Adjustments, Personal Files, History and Audit Logs.':'শিক্ষার্থী, উপস্থিতি, সময়সূচি, পাঠদানের সময়, Salary Tracker, আয়ের সংশোধন, Personal Files, History ও Audit Logs।',
  'Admin login, password, website design, branding, contact details and Teaching Resources.':'Admin Login, Password, Website Design, Branding, যোগাযোগের তথ্য ও Teaching Resources।',
  'Current admin password':'বর্তমান Admin Password','Enter your current admin password':'বর্তমান Admin Password লিখুন',
  'Type RESET ALL to confirm':'নিশ্চিত করতে RESET ALL লিখুন',
  'This action cannot be undone. The reset requires your current admin password and a fresh confirmation.':'এই কাজ আর Undo করা যাবে না। Reset করতে বর্তমান Admin Password ও নতুন করে Confirmation লাগবে।',
  'Final confirmation: permanently reset all website records and uploaded Personal Files? Your admin account and website design will remain.':'সব Website Record ও আপলোড করা Personal Files স্থায়ীভাবে মুছতে চান? Admin Account ও Website Design থাকবে।',
  'Enter your current admin password.':'বর্তমান Admin Password লিখুন।',
  'Type RESET ALL exactly to confirm.':'নিশ্চিত করতে হুবহু RESET ALL লিখুন।',
  'Your admin session could not be verified. Please log in again.':'Admin Session যাচাই করা যায়নি। আবার Login করুন।',
  'The admin account has no email address for password verification.':'Password যাচাইয়ের জন্য Admin Account-এর Email পাওয়া যায়নি।',
  'Admin password is incorrect. Nothing was reset.':'Admin Password ভুল। কিছুই Reset করা হয়নি।',
  'Password verification returned a different account. Reset cancelled.':'Password যাচাইয়ে ভিন্ন Account পাওয়া গেছে। Reset বাতিল করা হয়েছে।',
  'Could not list Personal Files:':'Personal Files তালিকা পাওয়া যায়নি:',
  'Could not remove uploaded Personal Files:':'আপলোড করা Personal Files মুছতে পারেনি:',
  'Website reset completed. Admin account, website design and Teaching Resources remain.':'Website Reset সম্পন্ন হয়েছে। Admin Account, Website Design ও Teaching Resources অক্ষত আছে।',
  

});
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const formatDate=(value:any)=>{if(!value)return '—';const raw=String(value).slice(0,10);const match=raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);return match?`${match[2]}/${match[3]}/${match[1]}`:raw};const formatDateTime=(value:any)=>{if(!value)return '';const d=new Date(value);return new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Dhaka',month:'2-digit',day:'2-digit',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).format(d).replace(',',' ·')};const formatFileSize=(bytes:number)=>bytes<1024?`${bytes} B`:bytes<1048576?`${(bytes/1024).toFixed(1)} KB`:`${(bytes/1048576).toFixed(1)} MB`;const fileExtension=(name:string)=>String(name||'').split('.').pop()?.toLowerCase()||'';
const filePreviewKind=(fileRow:Row)=>{const ext=fileExtension(fileRow.original_name||fileRow.display_name),mime=String(fileRow.content_type||'').toLowerCase();if(mime.startsWith('image/')||['png','jpg','jpeg','gif','webp','bmp','svg'].includes(ext))return 'image';if(mime==='application/pdf'||ext==='pdf')return 'pdf';if(['doc','docx','xls','xlsx','ppt','pptx'].includes(ext))return 'office';if(mime.startsWith('text/')||['txt','csv','md','json','xml','log'].includes(ext))return 'text';return 'unsupported'};const pct=(a:Row[])=>attendancePercentage(a);const go=(path:string)=>{location.href=path};

type IconName='phone'|'facebook'|'whatsapp'|'pin'|'book'|'cap'|'target'|'monitor';
function Icon({name}:{name:IconName}){
  const common={width:24,height:24,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round' as const,strokeLinejoin:'round' as const,'aria-hidden':true as const};
  if(name==='phone') return <svg {...common}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.62a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.28-1.28a2 2 0 0 1 2.11-.45c.84.29 1.72.5 2.62.62A2 2 0 0 1 22 16.92z"/></svg>;
  if(name==='facebook') return <svg {...common} fill="currentColor" stroke="none"><path d="M13.45 21v-8.2h2.76l.41-3.2h-3.17V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.29-.04-1.29-.14-2.45-.14-2.43 0-4.09 1.48-4.09 4.2V9.6H7.45v3.2h2.75V21h3.25z"/></svg>;
  if(name==='whatsapp') return <svg {...common}><path d="M20.4 11.7a8.4 8.4 0 0 1-12.4 7.4L3 20l.95-4.8a8.4 8.4 0 1 1 16.45-3.5z"/><path d="M8.2 7.7c.2-.45.4-.46.7-.47h.55c.18 0 .38.03.55.42l.8 1.9c.1.23.08.42-.05.6l-.55.68c-.16.18-.32.36-.14.68.18.32.8 1.3 1.75 2.1 1.2 1.02 2.2 1.35 2.53 1.5.32.16.5.13.68-.08l.86-1.02c.2-.24.4-.28.68-.17l1.8.86c.27.13.45.2.52.32.07.12.07.7-.16 1.35-.23.65-1.35 1.28-1.88 1.35-.48.06-1.1.09-1.78-.12-.4-.13-.9-.3-1.55-.58-2.73-1.18-4.5-3.94-4.64-4.12-.14-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.98.94-2.4z"/></svg>;
  if(name==='pin') return <svg {...common}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></svg>;
  if(name==='book') return <svg {...common}><path d="M3 5.5c3.2-1.6 6.2-1.3 9 1v13c-2.8-2.3-5.8-2.6-9-1z"/><path d="M21 5.5c-3.2-1.6-6.2-1.3-9 1v13c2.8-2.3 5.8-2.6 9-1z"/></svg>;
  if(name==='cap') return <svg {...common}><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3.8 2.8 8.2 2.8 12 0v-5M22 9v6"/><circle cx="22" cy="17" r="1"/></svg>;
  if(name==='target') return <svg {...common}><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 10-10M16 3h5v5"/></svg>;
  return <svg {...common}><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
}
function Brand({href='#home',className=''}:{href?:string,className?:string}){
  return <a className={`brand ${className}`} href={href} aria-label="Torun's Tuition Point">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 38"><path d="M3 12 24 3l21 9-21 9L3 12Z"/><path d="M11 16v8c8 6 18 6 26 0v-8M45 12v13"/><circle cx="45" cy="28" r="2"/></svg></span>
    <span className="brand-wordmark"><span>Torun's</span> <strong>Tuition Point</strong></span>
  </a>;
}

function App(){const[lang,setLang]=useState<Lang>((localStorage.getItem('language')==='bn'?'bn':'en'));const[theme,setTheme]=useState(localStorage.getItem('ttp-theme')||'dark');const[mobileMenuOpen,setMobileMenuOpen]=useState(false);const t=(s:string)=>lang==='bn'?words[s]||s:s;useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.lang=lang;localStorage.setItem('ttp-theme',theme);localStorage.setItem('language',lang)},[theme,lang]);const switches=<><button className="plain" onClick={()=>setLang(lang==='en'?'bn':'en')}>{lang==='en'?'বাংলা':'English'}</button><button className="plain" aria-label="Toggle theme" onClick={()=>setTheme(theme==='light'?'dark':'light')}>{theme==='light'?'◐':'☀'}</button></>;
if(location.pathname.startsWith('/admin'))return <Admin t={t} switches={switches}/>;
return <>
<header className="site-header">
  <Brand />
  <button type="button" className={`mobile-menu-toggle ${mobileMenuOpen?'is-open':''}`} aria-label={mobileMenuOpen?'Close navigation':'Open navigation'} aria-expanded={mobileMenuOpen} onClick={()=>setMobileMenuOpen(v=>!v)}>
    <span></span><span></span><span></span>
  </button>
  <nav className={mobileMenuOpen?'mobile-nav is-open':'mobile-nav'} aria-label="Main navigation">
    {['Home','About','Classes','Achievements','Contact'].map((s,i)=><a key={s} href={['#home','#about','#classes','#achievements','#contact'][i]} onClick={()=>setMobileMenuOpen(false)}>{t(s)}</a>)}
    <a className="mobile-admin-link" href="/admin" onClick={()=>setMobileMenuOpen(false)}>{t('Admin login')} ↗</a>
  </nav>
  <div className="header-actions">
    {switches}
    <a className="btn admin-nav" href="/admin"><span className="admin-nav-icon">↗</span>{t('Admin login')}</a>
  </div>
</header>
<main className="public">
  <section id="home" className="hero">
    <div className="hero-copy">
      <p className="eyebrow"><span className="eyebrow-line"/> EDUCATION · CUET</p>
      <p className="hero-kicker">{t('Building strong foundations through quality education')}</p>
      <h1><span>Torun's</span><strong>Tuition Point</strong></h1>
      <p className="hero-lead">{t('A dedicated tuition service for school, college and admission preparation.')}</p>
      <div className="hero-teacher"><strong>{t('Afran Islam Torun')}</strong><span>{t('Civil Engineering, CUET')}</span></div>
      <div className="hero-actions">
        <a className="btn" href="#contact" onClick={()=>setMobileMenuOpen(false)}>{t('Book a Class')} <span aria-hidden="true">↗</span></a>
        <a className="btn outline" href="#classes" onClick={()=>setMobileMenuOpen(false)}>{t('View Classes')} <span aria-hidden="true">↓</span></a>
      </div>
      <div className="availability-note"><span className="pulse-dot"/>{t('Available for both online and offline classes.')}</div>
    </div>
    <figure className="hero-portrait">
      <img src="/afran.webp" alt={t('Afran Islam Torun')} />
      <figcaption><span>TEACHER PROFILE</span><strong>{t('Afran Islam Torun')} · CUET</strong></figcaption>
    </figure>
  </section>

  <section id="about" className="content-section about-section">
    <div className="section-heading"><span className="section-number">01</span><div><p className="section-eyebrow">{t('Teacher profile')}</p><h2>{t('Clarity in learning.')} <em>{t('Confidence in progress.')}</em></h2></div></div>
    <div className="about-copy">
      <p>{t('I study Civil Engineering at CUET and am committed to helping students understand Physics, Chemistry and Mathematics through clear, structured learning.')}</p>
      <p>{t('Selected for admission at KUET, MIST and BUTEX.')}</p>
    </div>
  </section>

  <section id="achievements" className="content-section achievements-section">
    <div className="section-heading"><span className="section-number">02</span><div><p className="section-eyebrow">{t('Academic achievements')}</p><h2>{t('Academic milestones.')}<span className="accent-dot">.</span></h2></div></div>
    <div className="achievement-grid">
      {['CUET','KUET','MIST','BUTEX'].map((s,i)=><article key={s} className={`achievement-card ${i===0?'current-achievement':''}`}><span className="achievement-no">0{i+1}</span><h3>{s}</h3><p>{t(i?'Admission selection':'Current institution')}</p>{i===0&&<span className="current-tag">CURRENT</span>}</article>)}
    </div>
  </section>

  <section id="classes" className="content-section classes-section">
    <div className="section-heading"><span className="section-number">03</span><div><p className="section-eyebrow">{t('Class options')}</p><h2>{t('Our Classes')}</h2><p className="section-intro">{t('Structured support for school, college and admission preparation.')}</p></div></div>
    <div className="class-grid">
      {classOptions.map((c,i)=><article key={c} className="class-card"><span className="class-icon"><Icon name={i<2?'book':i<4?'cap':'target'}/></span><strong>{i<2?`${t('Class')} ${t(c)}`:t(c)}</strong><small>{i<2?'Physics · Chemistry · Mathematics':i<4?'Physics':'Admission preparation'}</small></article>)}
    </div>
    <div className="subjects-panel"><div><span className="subject-kicker">SCHOOL</span><h3>Class 9 &amp; Class 10</h3><p>Physics · Chemistry · Mathematics</p></div><div><span className="subject-kicker">COLLEGE</span><h3>HSC 1st &amp; 2nd Year</h3><p>Physics</p></div><div><span className="subject-kicker">ADMISSION</span><h3>Admission Preparation</h3><p>Focused academic guidance</p></div></div>
  </section>

  <section id="contact" className="content-section contact-section">
    <div className="section-heading"><span className="section-number">04</span><div><p className="section-eyebrow">{t('Get in touch')}</p><h2>{t("Let's talk about")} <em>{t('your next step.')}</em></h2><p className="section-intro">{t('Get in touch for tuition information.')}</p></div></div>
    <div className="contact-grid">
      <a className="contact-card" href="tel:+8801631951696"><span className="contact-icon"><Icon name="phone"/></span><span className="contact-copy"><small>{t('Phone')}</small><strong>+880 1631-951696</strong><em>{t('Speak with Afran')}</em></span><span className="contact-arrow">↗</span></a>
      <a className="contact-card" href="https://www.facebook.com/afran.islam.982" target="_blank" rel="noreferrer"><span className="contact-icon facebook-icon"><Icon name="facebook"/></span><span className="contact-copy"><small>{t('Facebook')}</small><strong>{t('Connect on Facebook')}</strong><em>{t('Visit profile')}</em></span><span className="contact-arrow">↗</span></a>
      <a className="contact-card" href="https://wa.me/8801631951696" target="_blank" rel="noreferrer"><span className="contact-icon whatsapp-icon"><Icon name="whatsapp"/></span><span className="contact-copy"><small>{t('WhatsApp')}</small><strong>{t('Send an inquiry')}</strong><em>{t('Message Afran')}</em></span><span className="contact-arrow">↗</span></a>
      <a className="contact-card" href="https://www.google.com/maps/search/?api=1&query=Poshu+Hospital+Road%2C+Gafargaon%2C+Mymensingh%2C+Bangladesh" target="_blank" rel="noreferrer"><span className="contact-icon"><Icon name="pin"/></span><span className="contact-copy"><small>{t('Location')}</small><strong>{t('Poshu Hospital Road')}</strong><em>{t('Gafargaon, Mymensingh')}</em></span><span className="contact-arrow">↗</span></a>
      <div className="contact-card contact-card-static"><span className="contact-icon"><Icon name="monitor"/></span><span className="contact-copy"><small>{t('Study modes')}</small><strong>{t('Online & Offline')}</strong><em>{t('Available for both online and offline classes.')}</em></span></div>
    </div>
  </section>
</main>
<footer className="site-footer"><Brand /><span>{t('Afran Islam Torun')} · +880 1631-951696</span><a href="/admin">{t('Admin login')} ↗</a><span>© {new Date().getFullYear()} Torun's Tuition Point · {t('All rights reserved.')}</span></footer><div className="developer-credit">Developed by Ashrafujjaman Rafi</div>
</>}
const studentFields=['name','phone','institution','level','subjects','guardian','fee','monthly_target','joined','notes','status'];
const scheduleFields=['day','start_time','end_time','student_id','class_name','subject','location','mode','notes'];
const classOptions=['9','10','HSC 1st Year','HSC 2nd Year','Admission'];
const teachingResources=[
 {id:'walter-fendt',name:'Walter Fendt',subtitle:'Interactive Physics Applets',icon:'⚛️',url:'https://www.walter-fendt.de/html5/phen/',subjects:['Physics'],description:'Interactive physics applets for demonstrating mechanics, forces, motion, waves, electrodynamics, optics, thermodynamics and modern physics. Change variables and show students how physical systems behave.'},
 {id:'falstad',name:'Falstad Circuit Simulator',subtitle:'Electronics & Circuit Experiments',icon:'🔌',url:'https://www.falstad.com/circuit/',subjects:['Physics','Electronics'],description:'Build and modify electronic circuits, switch components on or off, and watch animated current and voltage behaviour. Useful for explaining circuit diagrams, Ohm’s law, resistors and LRC circuits.'},
 {id:'geogebra',name:'GeoGebra',subtitle:'Dynamic Mathematics Tools',icon:'📐',url:'https://www.geogebra.org/',subjects:['Mathematics'],description:'Explore algebra, geometry, functions, graphs, measurements, probability, statistics and 3D mathematics. Create dynamic constructions to demonstrate how mathematical relationships change.'},
 {id:'desmos',name:'Desmos',subtitle:'Graphing Calculator',icon:'📈',url:'https://www.desmos.com/calculator',subjects:['Mathematics'],description:'Plot points, equations and curves; create tables; inspect intercepts and intersections; and use sliders to show how changing a parameter affects a graph.'},
 {id:'wolfram-alpha',name:'Wolfram Alpha',subtitle:'Computational Knowledge Engine',icon:'🧮',url:'https://www.wolframalpha.com/',subjects:['Mathematics','Physics','Chemistry'],description:'Enter natural-language questions or mathematical expressions to calculate and explore algebra, calculus, statistics, physics, chemistry, units and plots. Helpful for checking calculations and investigating problems.'},
 {id:'excalidraw',name:'Excalidraw',subtitle:'Digital Whiteboard & Diagrams',icon:'✏️',url:'https://excalidraw.com/',subjects:['Visual Teaching'],description:'Sketch hand-drawn style diagrams, flowcharts, concept maps and lesson explanations on a flexible whiteboard. Useful for breaking down a difficult topic visually or planning a lesson.'},
 {id:'biodigital',name:'BioDigital Human',subtitle:'Interactive 3D Human Anatomy',icon:'🫀',url:'https://human.biodigital.com/',subjects:['Biology'],description:'Explore interactive 3D models of human anatomy, body systems, physiology, conditions and treatments. Rotate and inspect structures to make biological and health-science topics easier to explain.'},
 {id:'phet',name:'PhET Interactive Simulations',subtitle:'Interactive Science & Math Simulations',icon:'🧪',url:'https://phet.colorado.edu/',subjects:['Physics','Mathematics','Chemistry','Biology'],description:'Use free, research-based interactive simulations across physics, chemistry, biology, earth and space science, and mathematics. Students can change variables, experiment and observe results.'},
 {id:'ptable',name:'Ptable',subtitle:'Interactive Periodic Table',icon:'⚗️',url:'https://ptable.com/',subjects:['Chemistry'],description:'Explore the periodic table with element information and interactive views of properties, electron configurations, isotopes and compounds. Useful for comparing elements and teaching periodic trends.'}
] as const;
const teachingResourceCategories=['All Tools','Physics','Electronics','Mathematics','Chemistry','Biology','Visual Teaching'] as const;

const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthApplies=(studentRow:Row,monthNumber:number,year:number)=>{if(studentRow.joined){const joinedYear=Number(String(studentRow.joined).slice(0,4));const joinedMonth=Number(String(studentRow.joined).slice(5,7));if(!(year>joinedYear||(year===joinedYear&&monthNumber>=joinedMonth)))return false}if(studentRow.archived_at){const archived=String(studentRow.archived_at);const archivedYear=Number(archived.slice(0,4));const archivedMonth=Number(archived.slice(5,7));if(year>archivedYear||(year===archivedYear&&monthNumber>archivedMonth))return false}return true};
const scheduleMinutes=(row:Row)=>{if(!row.start_time||!row.end_time)return 0;const [sh,sm]=String(row.start_time).slice(0,5).split(':').map(Number);const [eh,em]=String(row.end_time).slice(0,5).split(':').map(Number);if([sh,sm,eh,em].some(n=>!Number.isFinite(n)))return 0;let total=(eh*60+em)-(sh*60+sm);if(total<0)return 0;return total};
const formatHours=(minutes:number)=>`${Math.floor(minutes/60)}h ${minutes%60}m`;
const shiftIsoDay=(iso:string,offset:number)=>{const d=new Date(`${iso}T00:00:00Z`);d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)};
const weekStartSaturday=(iso:string)=>{const day=new Date(`${iso}T00:00:00Z`).getUTCDay();return shiftIsoDay(iso,-((day+1)%7))};
const completedSchedule=(row:Row)=>Boolean(row.end_time&&row.day&&Date.parse(`${row.day}T${String(row.end_time).slice(0,5)}:00+06:00`)<=Date.now());

const formFieldLabels:Record<string,string>={name:'Full Name',phone:'Phone Number',institution:'Institution',level:'Class',subjects:'Subjects',guardian:'Guardian Phone',fee:'Monthly Tuition Fee',monthly_target:'Monthly Class Target',joined:'Starting Date',notes:'Notes',status:'Status',day:'Date',start_time:'Start Time',end_time:'End Time',student_id:'Student',subject:'Subject',class_name:'Class',location:'Location',mode:'Mode'};
const scheduleHeaderLabels:Record<string,string>={day:'Date',start_time:'Start Time',name:'Student',class_name:'Class',subject:'Subject',mode:'Mode',status:'Status',Action:'Action',end_time:'End Time'};
function Admin({t,switches}:{t:(s:string)=>string,switches:React.ReactNode}){const[auth,setAuth]=useState(false),[ready,setReady]=useState(false),[page,setPage]=useState('Overview'),[data,setData]=useState<Record<string,Row[]>>({students:[],attendance:[],schedules:[],salary_tracker:[],student_monthly_targets:[],personal_files:[],income_adjustments:[],activity_logs:[],audit_events:[]}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[date,setDate]=useState(today()),[search,setSearch]=useState(''),[filter,setFilter]=useState('active'),[sort,setSort]=useState(false),[period,setPeriod]=useState('Daily'),[editor,setEditor]=useState<{table:string,row:Row}|null>(null),[detail,setDetail]=useState<Row|null>(null),[marks,setMarks]=useState<Record<string,string>>({}),[trash,setTrash]=useState(false),[selected,setSelected]=useState<string[]>([]),[month,setMonth]=useState(today().slice(0,7));const[salaryYear,setSalaryYear]=useState(Number(today().slice(0,4)));const[hoursPeriod,setHoursPeriod]=useState('Weekly'),[hoursAnchor,setHoursAnchor]=useState(today()),[targetDrafts,setTargetDrafts]=useState<Record<string,string>>({}),[selectedFile,setSelectedFile]=useState<File|null>(null),[fileNameDraft,setFileNameDraft]=useState(''),[fileInputKey,setFileInputKey]=useState(0),[previewFile,setPreviewFile]=useState<Row|null>(null),[previewUrl,setPreviewUrl]=useState(''),[previewLoading,setPreviewLoading]=useState(false),[previewError,setPreviewError]=useState(''),[previewText,setPreviewText]=useState(''),[adjustmentDraft,setAdjustmentDraft]=useState<{id?:string,year:number,month:number,amount:string,note:string}>({year:Number(today().slice(0,4)),month:Number(today().slice(5,7)),amount:'',note:''}),[showHiddenSalaryStudents,setShowHiddenSalaryStudents]=useState(false),[resourceSearch,setResourceSearch]=useState(''),[resourceCategory,setResourceCategory]=useState('All Tools'),[resetPassword,setResetPassword]=useState(''),[resetPhrase,setResetPhrase]=useState('');
async function check(){if(!db){setReady(true);return}const {data:s}=await db.auth.getSession();if(s.session){const {data:a}=await db.from('admin_users').select('id').eq('id',s.session.user.id).maybeSingle();setAuth(!!a)}else setAuth(false);setReady(true)}
async function load(){if(!db)return;setBusy(true);try{const tables=Object.keys(data);const results=await Promise.all(tables.map(async x=>{const rows:Row[]=[];for(let offset=0;;offset+=500){const r=await db!.from(x).select('*').order('created_at',{ascending:false}).order('id').range(offset,offset+499);if(r.error)throw r.error;rows.push(...(r.data||[]));if((r.data||[]).length<500)break}return rows}));setData(Object.fromEntries(tables.map((x,i)=>[x,results[i]])))}catch(e){setMsg(e instanceof Error?e.message:String(e))}finally{setBusy(false)}}
useEffect(()=>{void check();const sub=db?.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){setAuth(false);setPreviewFile(null);setPreviewUrl('');setPreviewText('');setData({students:[],attendance:[],schedules:[],salary_tracker:[],student_monthly_targets:[],personal_files:[],income_adjustments:[],activity_logs:[],audit_events:[]})}});return()=>{sub?.data.subscription.unsubscribe()}},[]);useEffect(()=>{if(auth)void load()},[auth]);useEffect(()=>{setMarks(Object.fromEntries(data.attendance.filter(a=>a.day===date).map(a=>[a.student_id,a.status])))},[date,data.attendance]);useEffect(()=>{setTargetDrafts({})},[month]);
async function mutate(table:string,row:Row){if(!db)return;setBusy(true);const{id,created_at,...values}=row;if(table==='students'){for(const key of ['phone','institution','level','guardian','fee','monthly_target','joined','notes'])if(values[key]==='')values[key]=null;if(!values.status)values.status='active'}if(table==='schedules'&&values.end_time==='')values.end_time=null;const res=id?await db.from(table).update(values).eq('id',id):await db.from(table).insert(values);setBusy(false);if(res.error){setMsg(res.error.message);return}setEditor(null);setMsg('Saved');await load()}
async function saveMonthlyTarget(studentRow:Row,rawValue:string){
 if(!db)return;
 const year=Number(month.slice(0,4)),monthNumber=Number(month.slice(5,7));
 const existing=monthlyTargetRecordFor(studentRow,month);
 const trimmed=rawValue.trim();
 if(trimmed===''){
  const defaultTarget=Number(studentRow.monthly_target||0);
  if(existing?.cycle_start_date&&defaultTarget>0){
   const result=await db.from('student_monthly_targets').update({target_days:defaultTarget}).eq('id',existing.id);
   if(result.error){setMsg(result.error.message);return}
  }else{
   const result=await db.from('student_monthly_targets').delete().eq('student_id',studentRow.id).eq('year',year).eq('month',monthNumber);
   if(result.error){setMsg(result.error.message);return}
  }
  setMsg('Target saved');await load();return;
 }
 const target=Number(trimmed);
 if(!Number.isInteger(target)||target<1||target>31){setMsg('Enter a target between 1 and 31 days');return}
 const result=await db.from('student_monthly_targets').upsert({student_id:studentRow.id,year,month:monthNumber,target_days:target},{onConflict:'student_id,year,month'});
 if(result.error){setMsg(result.error.message);return}
 setMsg('Target saved');await load();
}
async function resetMonthlyCycle(studentRow:Row,progress:{target:number,done:boolean}){
 if(!db||!progress.done||month!==today().slice(0,7))return;
 const [year,monthNumber]=month.split('-').map(Number);
 const payment=data.salary_tracker.find(r=>r.student_id===studentRow.id&&Number(r.year)===year&&Number(r.month)===monthNumber);
 if(payment?.status!=='paid'){setMsg('Record this month’s tuition payment in Salary Tracker before starting a new cycle.');setPage('Salary Tracker');return}
 if(!confirm(t('This month is complete and payment is recorded. Start a new cycle from tomorrow? Previous attendance history will be kept.')))return;
 const existing=monthlyTargetRecordFor(studentRow,month);
 const cycleStart=shiftIsoDay(today(),1);
 const result=await db.from('student_monthly_targets').upsert({
  student_id:studentRow.id,year,month:monthNumber,
  target_days:progress.target,
  cycle_start_date:cycleStart,
  cycle_number:Number(existing?.cycle_number||1)+1
 },{onConflict:'student_id,year,month'});
 if(result.error){setMsg(result.error.message);return}
 setMsg('New cycle started');await load();
}
async function archiveStudent(studentRow:Row){
 if(!db||!confirm(t('Archive student? Past attendance, schedules and salary history will be preserved.')))return;
 const result=await db.from('students').update({status:'inactive',archived_at:new Date(`${today()}T12:00:00+06:00`).toISOString()}).eq('id',studentRow.id);
 if(result.error){setMsg(result.error.message);return}
 setMsg('Student archived');await load();
}
async function restoreStudent(studentRow:Row){
 if(!db||!confirm(t('Confirm action?')))return;
 const result=await db.from('students').update({status:'active',archived_at:null}).eq('id',studentRow.id);
 if(result.error){setMsg(result.error.message);return}
 setMsg('Student restored');await load();
}
async function toggleAttendance(studentRow:Row,checked:boolean){
 if(!db)return;
 const status=checked?'present':'absent';
 const markedAt=checked?new Date().toISOString():null;
 setMarks(current=>({...current,[studentRow.id]:status}));
 setBusy(true);
 const result=await db.from('attendance').upsert({student_id:studentRow.id,day:date,status,marked_at:markedAt},{onConflict:'student_id,day'});
 setBusy(false);
 if(result.error){setMsg(result.error.message);await load();return}
 setMsg(checked?'Attendance saved':'Attendance unmarked');
 await load();
}async function toggleSalary(studentRow:Row,monthNumber:number){
 if(!db)return;
 const existing=data.salary_tracker.find(r=>r.student_id===studentRow.id&&Number(r.year)===salaryYear&&Number(r.month)===monthNumber);
 const nextStatus=existing?.status==='paid'?'unpaid':'paid';
 if(nextStatus==='unpaid'&&!confirm(t('Remove this payment mark? The amount will be removed from income totals.')))return;
 let amount=Number(studentRow.fee||0);
 if(nextStatus==='paid'&&(!Number.isFinite(amount)||amount<=0)){
  const entered=window.prompt(t('Enter amount received for this month'));
  if(entered===null)return;
  amount=Number(entered);
  if(!Number.isFinite(amount)||amount<=0){setMsg('Enter a valid amount greater than zero');return}
 }
 const payload={student_id:studentRow.id,year:salaryYear,month:monthNumber,amount:nextStatus==='paid'?amount:0,status:nextStatus,paid_date:nextStatus==='paid'?today():null};
 setBusy(true);
 const result=await db.from('salary_tracker').upsert(payload,{onConflict:'student_id,year,month'});
 setBusy(false);
 if(result.error){setMsg(result.error.message);return}
 setMsg('Saved');
 await load();
}
async function uploadPersonalFile(){
 if(!db||!selectedFile)return;
 const displayName=fileNameDraft.trim();
 if(!displayName){setMsg('Enter a display name for the file');return}
 if(selectedFile.size>50*1024*1024){setMsg('Maximum file size is 50 MB on the current Supabase Free plan.');return}
 const safeOriginal=selectedFile.name.replace(/[^a-zA-Z0-9._-]+/g,'_').slice(-120)||'uploaded-file';
 const storagePath=`${Date.now()}-${Math.random().toString(36).slice(2,8)}-${safeOriginal}`;
 setBusy(true);
 const uploaded=await db.storage.from('admin-personal-files').upload(storagePath,selectedFile,{contentType:selectedFile.type||'application/octet-stream',upsert:false});
 if(uploaded.error){setBusy(false);setMsg(uploaded.error.message);return}
 const saved=await db.from('personal_files').insert({display_name:displayName,original_name:selectedFile.name,storage_path:storagePath,content_type:selectedFile.type||null,size_bytes:selectedFile.size});
 if(saved.error){await db.storage.from('admin-personal-files').remove([storagePath]);setBusy(false);setMsg(saved.error.message);return}
 setBusy(false);setSelectedFile(null);setFileNameDraft('');setFileInputKey(v=>v+1);setMsg('File uploaded');await load();
}
async function openPersonalFile(fileRow:Row){
 if(!db)return;
 setPreviewFile(fileRow);setPreviewUrl('');setPreviewText('');setPreviewError('');setPreviewLoading(true);
 try{
  const result=await db.storage.from('admin-personal-files').createSignedUrl(fileRow.storage_path,600);
  if(result.error||!result.data?.signedUrl)throw new Error(result.error?.message||'Could not create a secure preview link.');
  const signedUrl=result.data.signedUrl;
  setPreviewUrl(signedUrl);
  if(filePreviewKind(fileRow)==='text'){
   if(Number(fileRow.size_bytes||0)>5*1024*1024)throw new Error('Text preview is limited to 5 MB. Use Open in New Tab or Download.');
   const response=await fetch(signedUrl);
   if(!response.ok)throw new Error('Could not load the text preview.');
   setPreviewText(await response.text());
  }
 }catch(error){setPreviewError(error instanceof Error?error.message:'Preview could not be opened.')}
 finally{setPreviewLoading(false)}
}
async function downloadPersonalFile(fileRow:Row){
 if(!db)return;
 const result=await db.storage.from('admin-personal-files').download(fileRow.storage_path);
 if(result.error||!result.data){setMsg(result.error?.message||'Download failed');return}
 const url=URL.createObjectURL(result.data);
 const link=document.createElement('a');link.href=url;link.download=fileRow.original_name||fileRow.display_name;document.body.appendChild(link);link.click();link.remove();
 window.setTimeout(()=>URL.revokeObjectURL(url),1500);
}
async function deletePersonalFile(fileRow:Row){
 if(!db||!confirm(t('Are you sure you want to delete this file?')))return;
 setBusy(true);
 const removed=await db.storage.from('admin-personal-files').remove([fileRow.storage_path]);
 if(removed.error){setBusy(false);setMsg(removed.error.message);return}
 const deleted=await db.from('personal_files').delete().eq('id',fileRow.id);
 setBusy(false);
 if(deleted.error){setMsg(deleted.error.message);return}
 if(previewFile?.id===fileRow.id){setPreviewFile(null);setPreviewUrl('');setPreviewText('')}setMsg('File deleted');await load();
}
async function setSalaryTrackerHidden(studentRow:Row,hidden:boolean){
 if(!db)return;
 const action=hidden?'Remove this student from Salary Tracker? Previous paid income will remain in totals.':'Restore this student to Salary Tracker?';
 if(!confirm(t(action)))return;
 const result=await db.from('students').update({salary_tracker_hidden:hidden}).eq('id',studentRow.id);
 if(result.error){setMsg(result.error.message);return}
 setMsg(hidden?'Student removed from Salary Tracker':'Student restored to Salary Tracker');await load();
}
async function permanentlyRemoveHiddenSalaryStudent(studentRow:Row){
 if(!db)return;
 const confirmation=window.prompt(t('Type REMOVE to permanently remove this student from the Salary Tracker hidden list. Their student profile, attendance, schedules and previous paid income will remain unchanged.'));
 if(confirmation!=='REMOVE')return;
 setBusy(true);
 const result=await db.from('students')
  .update({salary_tracker_permanently_removed:true})
  .eq('id',studentRow.id)
  .eq('salary_tracker_hidden',true);
 setBusy(false);
 if(result.error){setMsg(result.error.message);return}
 setMsg('Student removed from the Salary Tracker hidden list. Other records are unchanged.');
 await load();
}
async function saveIncomeAdjustment(){
 if(!db)return;
 const amount=Number(adjustmentDraft.amount);
 const year=Number(adjustmentDraft.year),monthNumber=Number(adjustmentDraft.month);
 const note=adjustmentDraft.note.trim();
 if(!Number.isInteger(year)||year<2000||year>2100||!Number.isInteger(monthNumber)||monthNumber<1||monthNumber>12){setMsg('Enter a valid month and year');return}
 if(!Number.isFinite(amount)||amount===0){setMsg('Adjustment amount must be a non-zero number');return}
 if(!note){setMsg('Enter a reason for this adjustment');return}
 const payload={year,month:monthNumber,amount,note};
 setBusy(true);
 const result=adjustmentDraft.id
  ?await db.from('income_adjustments').update({...payload,updated_at:new Date().toISOString()}).eq('id',adjustmentDraft.id)
  :await db.from('income_adjustments').insert(payload);
 setBusy(false);
 if(result.error){setMsg(result.error.message);return}
 setAdjustmentDraft({year:salaryYear,month:Number(today().slice(5,7)),amount:'',note:''});
 setMsg('Income adjustment saved');await load();
}
async function deleteIncomeAdjustment(row:Row){
 if(!db||!confirm(t('Delete this income adjustment? The monthly total will be recalculated.')))return;
 const result=await db.from('income_adjustments').delete().eq('id',row.id);
 if(result.error){setMsg(result.error.message);return}
 if(adjustmentDraft.id===row.id)setAdjustmentDraft({year:salaryYear,month:Number(today().slice(5,7)),amount:'',note:''});
 setMsg('Income adjustment deleted');await load();
}
async function clearAllHistory(){
 if(!db||(!data.activity_logs.length&&!data.audit_events.length))return;
 const confirmation=window.prompt(t('Type DELETE ALL HISTORY to permanently clear History and Audit Trail.'));
 if(confirmation!=='DELETE ALL HISTORY')return;
 setBusy(true);
 const result=await db.rpc('clear_all_history');
 setBusy(false);
 if(result.error){setMsg(result.error.message);return}
 setSelected([]);setTrash(false);setMsg('All history permanently deleted');await load();
}
async function resetEntireWebsite(){
 if(!db||busy)return;
 if(!resetPassword){setMsg('Enter your current admin password.');return}
 if(resetPhrase!=='RESET ALL'){setMsg('Type RESET ALL exactly to confirm.');return}
 if(!window.confirm(t('Final confirmation: permanently reset all website records and uploaded Personal Files? Your admin account and website design will remain.')))return;
 setBusy(true);setMsg('');
 try{
  // Require a fresh password authentication for the current admin.
  const current=await db.auth.getUser();
  if(current.error||!current.data.user)throw new Error('Your admin session could not be verified. Please log in again.');
  const email=current.data.user.email;
  if(!email)throw new Error('The admin account has no email address for password verification.');
  const reauth=await db.auth.signInWithPassword({email,password:resetPassword});
  if(reauth.error||!reauth.data.user)throw new Error('Admin password is incorrect. Nothing was reset.');
  if(reauth.data.user.id!==current.data.user.id)throw new Error('Password verification returned a different account. Reset cancelled.');

  // Personal Files are stored as objects in a private Storage bucket.
  // List recursively first, then remove in small batches before clearing metadata.
  const bucket=db.storage.from('admin-personal-files');
  const storagePaths:string[]=[];
  const collectStorageFiles=async(prefix:string):Promise<void>=>{
   for(let offset=0;;offset+=100){
    const listed=await bucket.list(prefix,{limit:100,offset,sortBy:{column:'name',order:'asc'}});
    if(listed.error)throw new Error(`Could not list Personal Files: ${listed.error.message}`);
    const items=listed.data||[];
    for(const item of items){
     const path=prefix?`${prefix}/${item.name}`:item.name;
     const storageItem=item as unknown as Row;
     if(!storageItem.id)await collectStorageFiles(path);
     else storagePaths.push(path);
    }
    if(items.length<100)break;
   }
  };
  await collectStorageFiles('');
  for(let i=0;i<storagePaths.length;i+=100){
   const removed=await bucket.remove(storagePaths.slice(i,i+100));
   if(removed.error)throw new Error(`Could not remove uploaded Personal Files: ${removed.error.message}. Website records have not been reset.`);
  }

  const reset=await db.rpc('reset_all_website_data',{p_confirmation:resetPhrase});
  if(reset.error)throw new Error(reset.error.message||'The database reset failed.');
  setResetPassword('');setResetPhrase('');
  setSelected([]);setMarks({});setTargetDrafts({});setEditor(null);setDetail(null);
  setPreviewFile(null);setPreviewUrl('');setPreviewText('');setPreviewError('');
  setShowHiddenSalaryStudents(false);
  setAdjustmentDraft({year:Number(today().slice(0,4)),month:Number(today().slice(5,7)),amount:'',note:''});
  setPage('Overview');
  setBusy(false);
  await load();
  setMsg('Website reset completed. Admin account, website design and Teaching Resources remain.');
 }catch(error){
  setMsg(error instanceof Error?error.message:String(error));
  setBusy(false);
 }
}
async function history(op:string){if(!db||!selected.length||!confirm(t('Confirm action?'))||(op==='purge'&&!confirm(t('Permanently delete')+'?')))return;const r=await db.rpc('manage_history',{ids:selected,operation:op});setMsg(r.error?r.error.message:'Saved');setSelected([]);await load()}
function csv(table:string){const rows=data[table];if(!rows.length)return;const keys=Object.keys(rows[0]);const exportHeader=(k:string)=>k==='level'||k==='class_name'?'Class':k;const escape=(v:any)=>'"'+String(v??'').replace(/^[=+@\-]/,"'$&").replaceAll('"','""')+'"';const dateKeys=['day','joined','paid_date','cycle_start_date','archived_at','created_at','marked_at'];const dateTimeKeys=['marked_at'];const content=[keys.map(exportHeader).join(','),...rows.map(r=>keys.map(k=>escape(dateTimeKeys.includes(k)&&r[k]?formatDateTime(r[k]):dateKeys.includes(k)&&r[k]?formatDate(r[k]):r[k])).join(','))].join('\n');const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=table+'.csv';a.click();URL.revokeObjectURL(url)}
const displaySnapshot=(value:Row|null)=>{if(!value)return value;const copy={...value};for(const key of ['day','joined','paid_date','cycle_start_date','archived_at'])if(copy[key])copy[key]=formatDate(copy[key]);for(const key of ['created_at','marked_at'])if(copy[key])copy[key]=formatDateTime(copy[key]);if('level' in copy){copy.Class=copy.level;delete copy.level}if('class_name' in copy){copy.Class=copy.class_name;delete copy.class_name}return copy};const student=(id:string)=>data.students.find(s=>s.id===id)?.name||id;const active=data.students.filter(s=>s.status==='active');const subjectGroups=Array.from(new Set(active.flatMap(s=>Array.isArray(s.subjects)?s.subjects:[]))).sort((a,b)=>String(a).localeCompare(String(b)));const classGroups=[...classOptions.filter(className=>active.some(s=>s.level===className)),...Array.from(new Set(active.filter(s=>s.level&&!classOptions.includes(s.level)).map(s=>String(s.level)))),...(active.some(s=>!s.level)?['Not assigned']:[])];const visibleStudents=data.students.filter(s=>(filter==='All'||s.status===filter)&&[s.name,s.phone,s.institution].join(' ').toLowerCase().includes(search.toLowerCase())).sort((a,b)=>sort?a.name.localeCompare(b.name):0);
 const monthlyTargetRecordFor=(studentRow:Row,monthKey:string)=>{const [year,monthNumber]=monthKey.split('-').map(Number);return data.student_monthly_targets.find(r=>r.student_id===studentRow.id&&Number(r.year)===year&&Number(r.month)===monthNumber)};
 const monthlyCompletionFor=(studentRow:Row,monthKey:string)=>{const [year,monthNumber]=monthKey.split('-').map(Number);const applicable=monthApplies(studentRow,monthNumber,year);const record=monthlyTargetRecordFor(studentRow,monthKey);const target=applicable?Number(record?.target_days??studentRow.monthly_target??0):0;const cycleStart=record?.cycle_start_date||`${monthKey}-01`;const completed=applicable?data.attendance.filter(a=>a.student_id===studentRow.id&&String(a.day).startsWith(monthKey)&&String(a.day)>=cycleStart&&['present','late'].includes(a.status)).length:0;const percent=target>0?Math.min(100,Math.round(completed/target*100)):null;return {target,completed,remaining:target>0?Math.max(0,target-completed):null,percent,done:target>0&&completed>=target,notApplicable:!applicable,cycleStart,cycleNumber:Number(record?.cycle_number||1)}};
 const recordedSchedules=data.schedules.filter(completedSchedule);
 const minutesForDay=(dayKey:string)=>recordedSchedules.filter(s=>s.day===dayKey).reduce((sum,s)=>sum+scheduleMinutes(s),0);
 let hourBuckets:{key:string,label:string,minutes:number}[]=[];
 if(hoursPeriod==='Weekly'){
  const weekStart=weekStartSaturday(hoursAnchor);
  hourBuckets=Array.from({length:7},(_,i)=>{const key=shiftIsoDay(weekStart,i);const dayName=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(`${key}T00:00:00Z`).getUTCDay()];return {key,label:`${t(dayName)} ${key.slice(8,10)}`,minutes:minutesForDay(key)}});
 }else if(hoursPeriod==='Monthly'){
  const year=Number(hoursAnchor.slice(0,4)),monthNumber=Number(hoursAnchor.slice(5,7)),daysInMonth=new Date(Date.UTC(year,monthNumber,0)).getUTCDate(),firstDay=`${year}-${String(monthNumber).padStart(2,'0')}-01`,firstOffset=(new Date(`${firstDay}T00:00:00Z`).getUTCDay()+1)%7,firstWeek=shiftIsoDay(firstDay,-firstOffset),weekCount=Math.ceil((daysInMonth+firstOffset)/7);
  hourBuckets=Array.from({length:weekCount},(_,i)=>{const startDay=shiftIsoDay(firstWeek,i*7),endDay=shiftIsoDay(startDay,6);const minutes=recordedSchedules.filter(s=>s.day>=startDay&&s.day<=endDay&&s.day.startsWith(hoursAnchor.slice(0,7))).reduce((sum,s)=>sum+scheduleMinutes(s),0);return {key:String(i+1),label:t(`Week ${i+1}`),minutes}});
 }else{
  const year=Number(hoursAnchor.slice(0,4));
  hourBuckets=monthNames.map((label,i)=>({key:String(i+1),label:t(label).slice(0,3),minutes:recordedSchedules.filter(s=>s.day.startsWith(`${year}-${String(i+1).padStart(2,'0')}`)).reduce((sum,s)=>sum+scheduleMinutes(s),0)}));
 }
 const hoursTotalMinutes=hourBuckets.reduce((sum,b)=>sum+b.minutes,0);
 const maxHoursMinutes=Math.max(1,...hourBuckets.map(b=>b.minutes));
 const dailyHourRows=data.schedules.filter(s=>s.day===hoursAnchor).sort((a,b)=>a.start_time.localeCompare(b.start_time));
 const salaryYearRows=data.salary_tracker.filter(r=>Number(r.year)===salaryYear);
 const paidSalaryRows=salaryYearRows.filter(r=>r.status==='paid');
 const paidMonthCount=paidSalaryRows.length;
 const salaryTrackerStudents=data.students.filter(s=>!s.salary_tracker_hidden&&!s.salary_tracker_permanently_removed);
 const hiddenSalaryStudents=data.students.filter(s=>Boolean(s.salary_tracker_hidden)&&!s.salary_tracker_permanently_removed);
 const salaryYearAdjustments=data.income_adjustments.filter(r=>Number(r.year)===salaryYear);
 const totalTuitionIncome=paidSalaryRows.reduce((sum,r)=>sum+Number(r.amount||0),0);
 const totalAdjustments=salaryYearAdjustments.reduce((sum,r)=>sum+Number(r.amount||0),0);
 const totalCollected=totalTuitionIncome+totalAdjustments;
 const monthlyIncomeRows=monthNames.map((name,index)=>{const monthNumber=index+1;const tuition=salaryYearRows.filter(r=>r.status==='paid'&&Number(r.month)===monthNumber).reduce((sum,r)=>sum+Number(r.amount||0),0);const adjustments=salaryYearAdjustments.filter(r=>Number(r.month)===monthNumber).reduce((sum,r)=>sum+Number(r.amount||0),0);return {name,month:monthNumber,tuition,adjustments,total:tuition+adjustments}});
 const maxMonthlyIncome=Math.max(1,...monthlyIncomeRows.map(r=>Math.abs(r.total)));
 const adjustmentRows=salaryYearAdjustments.sort((a,b)=>Number(b.month)-Number(a.month)||String(b.created_at).localeCompare(String(a.created_at)));
 const salaryAlerts:{student:Row,month:number,monthName:string,progress:ReturnType<typeof monthlyCompletionFor>}[]=[];
 const currentYear=Number(today().slice(0,4)),currentMonth=Number(today().slice(5,7));
 if(salaryYear<=currentYear){
  active.filter(studentRow=>!studentRow.salary_tracker_hidden&&!studentRow.salary_tracker_permanently_removed).forEach(studentRow=>{
   monthNames.forEach((monthName,index)=>{
    const monthNumber=index+1;
    if(salaryYear===currentYear&&monthNumber>currentMonth)return;
    if(!monthApplies(studentRow,monthNumber,salaryYear))return;
    const monthKey=`${salaryYear}-${String(monthNumber).padStart(2,'0')}`;
    const progress=monthlyCompletionFor(studentRow,monthKey);
    const payment=data.salary_tracker.find(r=>r.student_id===studentRow.id&&Number(r.year)===salaryYear&&Number(r.month)===monthNumber);
    if(progress.done&&payment?.status!=='paid')salaryAlerts.push({student:studentRow,month:monthNumber,monthName,progress});
   });
  });
 }

 const previewKind=previewFile?filePreviewKind(previewFile):'unsupported';
 const officeEmbedUrl=previewUrl?`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(previewUrl)}`:'';
 const officeTabUrl=previewUrl?`https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(previewUrl)}`:'';
 const visibleTeachingResources=teachingResources.filter(tool=>(resourceCategory==='All Tools'||tool.subjects.some(subject=>subject===resourceCategory))&&`${tool.name} ${tool.subtitle} ${tool.description} ${tool.subjects.join(' ')}`.toLowerCase().includes(resourceSearch.toLowerCase()));
 const attendanceReport=(rows:Row[])=> <div className="stats">{['present','absent','late'].map(s=><div key={s}><small>{t(s)}</small><strong>{rows.filter(r=>r.status===s).length}</strong></div>)}<div><small>{t('Average attendance')}</small><strong>{pct(rows).toFixed(1)}%</strong></div></div>;
if(!ready)return <main className="login">{t('Loading…')}</main>;if(!auth)return <main className="login"><Brand href="/" className="login-brand"/><div className="controls">{switches}</div><h1>{t('Admin login')}</h1>{!db&&<p>{t('Database not configured')}</p>}<form onSubmit={async e=>{e.preventDefault();if(!db)return;const f=new FormData(e.currentTarget);if(String(f.get('username')).trim().toLowerCase()!=='afran'){setMsg('Invalid login');return}const r=await db.auth.signInWithPassword({email:'afran@admin.invalid',password:String(f.get('password'))});if(r.error){setMsg(r.error.message);return}await check()}}><label>{t('Username')}<input name="username" required autoComplete="username"/></label><label>{t('Password')}<input name="password" type="password" required autoComplete="current-password"/></label><button disabled={!db}>{t('Login')}</button></form><p role="status">{t(msg)}</p></main>;
return <div className="admin"><aside><Brand href="/" className="admin-brand"/>{['Overview','Students','Attendance','Schedule','Daily Teaching Hours','Salary Tracker','Personal Files','Teaching Resources','History','Settings'].map(p=><button key={p} className={p===page?'selected':'plain'} onClick={()=>{setPage(p);setEditor(null);setDetail(null);setMsg('');setSelected([])}}>{t(p)}</button>)}<button className="plain" onClick={async()=>{await db?.auth.signOut();setAuth(false)}}>{t('Logout')}</button></aside><main className="workspace"><div className="top"><h1>{t(page)}</h1><div className="controls">{switches}</div></div><p role="status">{t(msg)} {busy?t('Loading…'):''}</p>
{page==='Overview'&&<>
 <section className="overview-current-count">
  <div><small>{t('Current students')}</small><strong>{active.length}</strong><span>{t('Currently active students')}</span></div>
 </section>
 <section className="overview-group-section">
  <div className="overview-section-heading"><h2>{t('Students by subject')}</h2><span>{subjectGroups.length} {t('Subjects')}</span></div>
  <div className="overview-group-grid">
   {subjectGroups.map(subjectName=>{const members=active.filter(s=>Array.isArray(s.subjects)&&s.subjects.includes(subjectName));return <article className="overview-group-card" key={subjectName}>
    <div className="overview-group-card-head"><h3>{t(subjectName)}</h3><span>{members.length}</span></div>
    <ul>{members.map(s=><li key={s.id}>{s.name}</li>)}</ul>
   </article>})}
   {!subjectGroups.length&&<p>{t('No students in this group')}</p>}
  </div>
 </section>
 <section className="overview-group-section">
  <div className="overview-section-heading"><h2>{t('Students by class')}</h2><span>{classGroups.length} {t('Classes')}</span></div>
  <div className="overview-group-grid">
   {classGroups.map(className=>{const members=className==='Not assigned'?active.filter(s=>!s.level):active.filter(s=>s.level===className);return <article className="overview-group-card" key={className}>
    <div className="overview-group-card-head"><h3>{t(className)}</h3><span>{members.length}</span></div>
    <ul>{members.map(s=><li key={s.id}>{s.name}</li>)}</ul>
   </article>})}
   {!classGroups.length&&<p>{t('No students in this group')}</p>}
  </div>
 </section>
</>}
{page==='Students'&&<>
 <div className="controls student-toolbar">
  <button onClick={()=>setEditor({table:'students',row:{joined:today(),status:'active',level:'9',subjects:[],fee:'',monthly_target:''}})}>{t('Add student')}</button>
  <button className="outline" onClick={()=>csv('students')}>{t('Export CSV')}</button>
  <input placeholder={t('Search')} value={search} onChange={e=>setSearch(e.target.value)}/>
  <input type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
  <select value={filter} onChange={e=>setFilter(e.target.value)}>{['active','inactive','All'].map(s=><option key={s} value={s}>{t(s==='inactive'?'Archived':s)}</option>)}</select>
  <button className="outline" onClick={()=>setSort(!sort)}>{t('Sort by name')}</button>
 </div>
 <div className="table-wrap"><table><thead><tr>{['name','phone','Class','Starting Date','Monthly Fee','Monthly Class Target','Monthly Progress','status','Action'].map(s=><th key={s}>{t(s)}</th>)}</tr></thead><tbody>
 {visibleStudents.map(s=>{const progress=monthlyCompletionFor(s,month);return <tr key={s.id}>
  <td>{s.name}</td><td>{s.phone}</td><td>{t(s.level)}</td><td>{formatDate(s.joined)}</td>
  <td>{s.fee===null||s.fee===undefined||s.fee===''?'—':`৳${Number(s.fee).toLocaleString('en-BD')}`}</td>
  <td>{progress.target||t('Not set')}</td>
  <td>{progress.percent===null?t(progress.notApplicable?'Not started':'Not set'):`${progress.completed}/${progress.target} · ${progress.percent}%`}</td>
  <td>{t(s.status==='inactive'?'Archived':s.status)}</td>
  <td><button className="plain" onClick={()=>setDetail(s)}>{t('Details')}</button><button className="plain" onClick={()=>setEditor({table:'students',row:{...s}})}>{t('Edit')}</button>{s.status==='active'?<button className="plain danger-text" onClick={()=>void archiveStudent(s)}>{t('Delete')}</button>:<button className="plain" onClick={()=>void restoreStudent(s)}>{t('Restore')}</button>}</td>
 </tr>})}
 </tbody></table>{!visibleStudents.length&&<p>{t('No records')}</p>}</div>
</>}
{page==='Attendance'&&<>
 <div className="controls attendance-toolbar">
  <label>{t('Attendance Date')}<input type="date" lang="en-US" value={date} onChange={e=>setDate(e.target.value)}/><small className="date-format-hint">{formatDate(date)}</small></label>
  <button className="outline" onClick={()=>csv('attendance')}>{t('Export CSV')}</button>
 </div>
 <div className="attendance-tick-list">
  {data.students.filter(s=>s.status==='active').map(s=>{
   const attendanceRecord=data.attendance.find(a=>a.student_id===s.id&&a.day===date);
   const isChecked=['present','late'].includes(marks[s.id]||attendanceRecord?.status||'');
   const savedAt=attendanceRecord?.marked_at||(['present','late'].includes(attendanceRecord?.status)?attendanceRecord?.created_at:null);
   return <div className="attendance-row" key={s.id}>
    <div className="attendance-student-name">
     <strong>{s.name}</strong>
     <small>{t('Starting Date')}: {formatDate(s.joined)}</small>
    </div>
    <div className="attendance-tick-wrap">
     <label className="attendance-tick" aria-label={`${t('Mark attendance')} ${s.name}`}>
      <input type="checkbox" checked={isChecked} disabled={busy} onChange={e=>void toggleAttendance(s,e.target.checked)}/>
      <span className="attendance-tick-visual" aria-hidden="true">✓</span>
     </label>
     {isChecked&&savedAt&&<small className="attendance-marked-at">{formatDateTime(savedAt)}</small>}
    </div>
   </div>;
  })}
  {!active.length&&<p>{t('No records')}</p>}
 </div>
 <section className="monthly-tuition-progress">
  <div className="monthly-progress-heading"><div><h2>{t('Monthly Tuition Progress')}</h2><p className="section-intro">{t('Track remaining teaching days for each student and complete their monthly tuition target.')}</p></div><label>{t('Month')}<input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label></div>
  <div className="table-wrap"><table><thead><tr><th>{t('Student')}</th><th>{t('Starting Date')}</th><th>{t('Completed Days')}</th><th>{t('Remaining Days')}</th><th>{t('Required Days')}</th><th>{t('Completion')}</th><th>{t('Status')}</th><th>{t('Action')}</th></tr></thead><tbody>
  {active.map(s=>{const progress=monthlyCompletionFor(s,month);const draft=targetDrafts[s.id]??(progress.target?String(progress.target):'');const monthPayment=data.salary_tracker.find(r=>r.student_id===s.id&&Number(r.year)===Number(month.slice(0,4))&&Number(r.month)===Number(month.slice(5,7)));return <tr key={s.id}>
   <td>{s.name}</td><td>{formatDate(s.joined)}</td><td>{progress.completed}</td><td>{progress.remaining===null?'—':progress.remaining}</td>
   <td>{progress.notApplicable?'—':<input className="target-input" type="number" min="1" max="31" value={draft} placeholder={t('Not set')} onChange={e=>setTargetDrafts(v=>({...v,[s.id]:e.target.value}))}/>}</td>
   <td>{progress.percent===null?'—':`${progress.percent}%`} {progress.target>0&&<div className="progress-track"><span style={{width:`${progress.percent||0}%`}}/></div>}</td>
   <td>{progress.done?<span className="completion-badge">{t('Month Completed')}</span>:progress.target>0?`${progress.remaining} ${t('Remaining Days')}`:t(progress.notApplicable?'Not started':'Not set')}{progress.cycleNumber>1&&<small className="cycle-number-label">{t('Cycle')} {progress.cycleNumber}</small>}</td>
   <td><div className="progress-actions">{!progress.notApplicable&&<button className="plain" onClick={()=>void saveMonthlyTarget(s,draft)}>{t('Save')}</button>}{progress.done&&month===today().slice(0,7)&&<button className="plain reset-cycle-button" onClick={()=>void resetMonthlyCycle(s,progress)}>{t(monthPayment?.status==='paid'?'Initialize from 0':'Record salary first')}</button>}</div></td>
  </tr>})}
  </tbody></table>{!active.length&&<p>{t('No records')}</p>}</div>
 </section>
</>}
{page==='Schedule'&&<>
 <div className="controls"><button onClick={()=>setEditor({table:'schedules',row:{day:date,start_time:'',end_time:'',student_id:'',class_name:'',subject:'',mode:'offline'}})}>{t('Add schedule')}</button><button className="outline" onClick={()=>csv('schedules')}>{t('Export CSV')}</button><input type="date" lang="en-US" value={date} onChange={e=>setDate(e.target.value)}/><small className="date-format-hint">{formatDate(date)}</small><select value={period} onChange={e=>setPeriod(e.target.value)}>{['Daily','Weekly','Monthly'].map(s=><option key={s} value={s}>{t(s)}</option>)}</select></div>
 {period==='Monthly'&&<div className="calendar">{Array.from({length:new Date(Number(date.slice(0,4)),Number(date.slice(5,7)),0).getDate()},(_,i)=>{const d=date.slice(0,7)+'-'+String(i+1).padStart(2,'0');return <button className="outline" key={d} onClick={()=>{setDate(d);setPeriod('Daily')}}>{i+1}<small>{data.schedules.filter(s=>s.day===d).length}</small></button>})}</div>}
 <div className="table-wrap"><table><thead><tr>{['day','start_time','end_time','name','class_name','subject','mode','Duration','status','Action'].map(s=><th key={s}>{t(scheduleHeaderLabels[s]||s)}</th>)}</tr></thead><tbody>
 {data.schedules.filter(s=>period==='Daily'?s.day===date:period==='Monthly'?s.day.startsWith(date.slice(0,7)):s.day>=date&&((Date.parse(s.day)-Date.parse(date))/86400000)<7).sort((a,b)=>(a.day+a.start_time).localeCompare(b.day+b.start_time)).map(s=>{const mins=scheduleMinutes(s);const finished=completedSchedule(s);const state=finished?'Completed':s.end_time?'Upcoming':t('No end time');return <tr key={s.id}>
  <td>{formatDate(s.day)}</td><td>{String(s.start_time||'').slice(0,5)}</td><td>{s.end_time?String(s.end_time).slice(0,5):'—'}</td><td>{student(s.student_id)}</td><td>{t(s.class_name||'Not assigned')}</td><td>{t(s.subject)}</td><td>{t(s.mode)}</td><td>{mins?formatHours(mins):'—'}</td><td>{t(state)}</td>
  <td><button className="plain" onClick={()=>setEditor({table:'schedules',row:{...s}})}>{t('Edit')}</button><button className="plain" onClick={async()=>{if(confirm(t('Confirm action?'))){const r=await db!.from('schedules').delete().eq('id',s.id);setMsg(r.error?r.error.message:'Saved');await load()}}}>{t('Delete')}</button></td>
 </tr>})}
 </tbody></table></div>
</>}
{page==='Daily Teaching Hours'&&<>
 <div className="hours-toolbar">
  <label>{t('Date')}<input type="date" lang="en-US" value={hoursAnchor} onChange={e=>setHoursAnchor(e.target.value)}/><small className="date-format-hint">{formatDate(hoursAnchor)}</small></label>
  <div className="segmented-hours">{['Weekly','Monthly','Yearly'].map(p=><button key={p} className={hoursPeriod===p?'selected':'outline'} onClick={()=>setHoursPeriod(p)}>{t(p)}</button>)}</div>
 </div>
 <div className="stats">
  <div><small>{t('Total Hours')}</small><strong>{formatHours(hoursTotalMinutes)}</strong></div>
  <div><small>{t('Recorded Classes')}</small><strong>{recordedSchedules.filter(s=>hoursPeriod==='Weekly'?s.day>=weekStartSaturday(hoursAnchor)&&s.day<=shiftIsoDay(weekStartSaturday(hoursAnchor),6):hoursPeriod==='Monthly'?s.day.startsWith(hoursAnchor.slice(0,7)):s.day.startsWith(hoursAnchor.slice(0,4))).length}</strong></div>
  <div><small>{t('Pending Sessions')}</small><strong>{data.schedules.filter(s=>!completedSchedule(s)&&(hoursPeriod==='Weekly'?s.day>=weekStartSaturday(hoursAnchor)&&s.day<=shiftIsoDay(weekStartSaturday(hoursAnchor),6):hoursPeriod==='Monthly'?s.day.startsWith(hoursAnchor.slice(0,7)):s.day.startsWith(hoursAnchor.slice(0,4)))).length}</strong></div>
 </div>
 <section className="hours-chart-panel">
  <div className="chart-heading"><div><h2>{t('Teaching Hours')}</h2><p>{t('Hours by period')}</p></div><strong>{formatHours(hoursTotalMinutes)}</strong></div>
  <div className="hours-chart">{hourBuckets.map(b=><div className="hours-bar-wrap" key={b.key}>
   <span className="hours-bar-value">{b.minutes?formatHours(b.minutes):'—'}</span>
   <div className="hours-bar-track"><span className="hours-bar" style={{height:`${b.minutes?Math.max(5,b.minutes/maxHoursMinutes*100):0}%`}}/></div>
   <small>{b.label}</small>
  </div>)}</div>
 </section>
 <h2>{t('Daily Records')} · {formatDate(hoursAnchor)}</h2>
 <div className="table-wrap"><table><thead><tr><th>{t('Student')}</th><th>{t('Start Time')}</th><th>{t('End Time')}</th><th>{t('Duration')}</th><th>{t('Status')}</th></tr></thead><tbody>
 {dailyHourRows.map(s=>{const mins=scheduleMinutes(s);const finished=completedSchedule(s);return <tr key={s.id}><td>{student(s.student_id)}</td><td>{String(s.start_time||'').slice(0,5)}</td><td>{s.end_time?String(s.end_time).slice(0,5):'—'}</td><td>{finished?formatHours(mins):'—'}</td><td>{finished?t('Completed'):s.end_time?t('Scheduled'):t('No end time')}</td></tr>})}
 </tbody></table>{!dailyHourRows.length&&<p>{t('No records')}</p>}</div>
 <p className="section-intro">{t('Only schedules with an End Time that has passed are included in recorded teaching hours. Schedules without an End Time remain saved but are not counted.')}</p>
</>}
{page==='Salary Tracker'&&<>
 <div className="salary-toolbar">
  <label>{t('Year')}<input type="number" min="2020" max="2100" value={salaryYear} onChange={e=>{const year=Number(e.target.value)||Number(today().slice(0,4));setSalaryYear(year);setAdjustmentDraft(v=>({...v,year}))}}/></label>
  <button className="outline" onClick={()=>csv('salary_tracker')}>{t('Export CSV')}</button>
  <button className="outline" onClick={()=>csv('income_adjustments')}>{t('Export Adjustments')}</button>
 </div>
 {salaryAlerts.length>0&&<section className="salary-alert-panel" role="status">
  <div className="salary-alert-heading"><span className="salary-alert-icon">!</span><div><h2>{t('Tuition completed — salary due')}</h2><p>{t('These students have completed their monthly teaching target. Please record their tuition payment.')}</p></div></div>
  <div className="salary-alert-list">{salaryAlerts.map(alert=><div className="salary-alert-row" key={`${alert.student.id}-${alert.month}`}>
   <div><strong>{alert.student.name}</strong><span>{t(alert.monthName)} · {alert.progress.completed}/{alert.progress.target} {t('Completed Days')} · {alert.progress.percent}%</span><small>{alert.student.fee===null||alert.student.fee===undefined||alert.student.fee===''?t('Fee not set'):`৳${Number(alert.student.fee).toLocaleString('en-BD')}`}</small></div>
   <button onClick={()=>void toggleSalary(alert.student,alert.month)}>{t('Mark paid')}</button>
  </div>)}</div>
 </section>}
 <div className="stats salary-summary salary-summary-two">
  <div><small>{t('Paid Months')}</small><strong>{paidMonthCount}</strong></div>
  <div><small>{t('Annual Income')}</small><strong>{totalCollected<0?`-৳${Math.abs(totalCollected).toLocaleString('en-BD')}`:`৳${totalCollected.toLocaleString('en-BD')}`}</strong></div>
 </div>
 <section className="income-panel">
  <div className="chart-heading"><div><h2>{t('Monthly Income')}</h2><p>{t('Income by month')} · {salaryYear}</p></div><strong>{totalCollected<0?`-৳${Math.abs(totalCollected).toLocaleString('en-BD')}`:`৳${totalCollected.toLocaleString('en-BD')}`}</strong></div>
  <div className="income-chart">{monthlyIncomeRows.map(r=><div className="income-bar-wrap" key={r.month}>
   <span className="income-bar-value">{r.total?(r.total<0?`-৳${Math.abs(r.total).toLocaleString('en-BD')}`:`৳${r.total.toLocaleString('en-BD')}`):'—'}</span>
   <div className="income-bar-track"><span className={`income-bar ${r.total<0?'negative':''}`} style={{height:`${r.total?Math.max(4,Math.abs(r.total)/maxMonthlyIncome*100):0}%`}}/></div>
   <small>{t(r.name).slice(0,3)}</small>
  </div>)}</div>
 </section>
 <div className="table-wrap"><table><thead><tr><th>{t('Month')}</th><th>{t('Tuition Income')}</th><th>{t('Adjustment')}</th><th>{t('Total Income')}</th><th>{t('Paid Students')}</th></tr></thead><tbody>
 {monthlyIncomeRows.map(r=><tr key={r.month}><td>{t(r.name)}</td><td>৳{r.tuition.toLocaleString('en-BD')}</td><td>{r.adjustments<0?'-':r.adjustments>0?'+':''}৳{Math.abs(r.adjustments).toLocaleString('en-BD')}</td><td><strong>{r.total<0?`-৳${Math.abs(r.total).toLocaleString('en-BD')}`:`৳${r.total.toLocaleString('en-BD')}`}</strong></td><td>{salaryYearRows.filter(x=>x.status==='paid'&&Number(x.month)===r.month).length}</td></tr>)}
 </tbody></table></div>

 <section className="income-adjustment-panel">
  <div className="income-adjustment-heading"><div><h2>{t(adjustmentDraft.id?'Edit adjustment':'Income Adjustments')}</h2><p>{t('Add a positive or negative correction. The original student payment records remain unchanged.')}</p></div></div>
  <form className="income-adjustment-form" onSubmit={e=>{e.preventDefault();void saveIncomeAdjustment()}}>
   <label>{t('Year')}<input type="number" min="2000" max="2100" value={adjustmentDraft.year} onChange={e=>setAdjustmentDraft(v=>({...v,year:Number(e.target.value)}))}/></label>
   <label>{t('Month')}<select value={adjustmentDraft.month} onChange={e=>setAdjustmentDraft(v=>({...v,month:Number(e.target.value)}))}>{monthNames.map((name,index)=><option key={name} value={index+1}>{t(name)}</option>)}</select></label>
   <label>{t('Adjustment amount')}<input type="number" step="0.01" value={adjustmentDraft.amount} placeholder="+500 or -200" onChange={e=>setAdjustmentDraft(v=>({...v,amount:e.target.value}))}/></label>
   <label className="adjustment-note-field">{t('Reason / Note')}<input type="text" value={adjustmentDraft.note} placeholder={t('Explain why this correction is needed')} onChange={e=>setAdjustmentDraft(v=>({...v,note:e.target.value}))}/></label>
   <div className="income-adjustment-actions"><button disabled={busy}>{t(adjustmentDraft.id?'Save changes':'Add adjustment')}</button>{adjustmentDraft.id&&<button type="button" className="outline" onClick={()=>setAdjustmentDraft({year:salaryYear,month:Number(today().slice(5,7)),amount:'',note:''})}>{t('Cancel')}</button>}</div>
  </form>
  <div className="income-adjustment-list">
   <h3>{t('Saved adjustments')} · {salaryYear}</h3>
   {adjustmentRows.map(row=><article className="income-adjustment-row" key={row.id}>
    <div><strong>{t(monthNames[Number(row.month)-1])} {row.year} · {Number(row.amount)>0?'+':''}৳{Number(row.amount).toLocaleString('en-BD')}</strong><small>{row.note}</small><span>{formatDateTime(row.created_at)}</span></div>
    <div><button className="plain" onClick={()=>setAdjustmentDraft({id:row.id,year:Number(row.year),month:Number(row.month),amount:String(row.amount),note:row.note})}>{t('Edit')}</button><button className="plain danger-text" onClick={()=>void deleteIncomeAdjustment(row)}>{t('Delete adjustment')}</button></div>
   </article>)}
   {!adjustmentRows.length&&<p>{t('No adjustments for this year')}</p>}
  </div>
 </section>

 <p className="salary-month-hint">{t("Blank months are available to record a payment.")}</p>
 <div className="salary-list">
  {salaryTrackerStudents.map(s=>{
   const entries=data.salary_tracker.filter(r=>r.student_id===s.id&&Number(r.year)===salaryYear);
   const paidForStudent=entries.filter(r=>r.status==='paid').length;
   const applicableMonths=monthNames.filter((_,i)=>monthApplies(s,i+1,salaryYear)).length;
   const studentIncome=entries.filter(r=>r.status==='paid').reduce((sum,r)=>sum+Number(r.amount||0),0);
   return <article className="salary-student" key={s.id}>
    <div className="salary-student-head">
     <div><h3>{s.name}</h3><p>{t(s.level||'')} · {t('Monthly Fee')}: {s.fee===null||s.fee===undefined||s.fee===''?t('Fee not set'):`৳${Number(s.fee).toLocaleString('en-BD')}`}</p></div>
     <div className="salary-student-actions"><span className="salary-progress">{paidForStudent}/{applicableMonths} {t('Paid Months')} · ৳{studentIncome.toLocaleString('en-BD')}</span><button className="plain danger-text" onClick={()=>void setSalaryTrackerHidden(s,true)}>{t('Remove from Salary Tracker')}</button></div>
    </div>
    <div className="salary-month-grid">
     {monthNames.map((monthLabel,index)=>{
      const record=entries.find(r=>Number(r.month)===index+1);
      const isApplicable=monthApplies(s,index+1,salaryYear);
      const isPaid=record?.status==='paid';
      return <button type="button" key={monthLabel} className={`salary-month ${!isApplicable?'not-applicable':isPaid?'paid':'available'}`} onClick={()=>void toggleSalary(s,index+1)} disabled={busy||!isApplicable} aria-pressed={isPaid} title={`${t(monthLabel)} · ${t(!isApplicable?'Not started':isPaid?'Paid':'Click to record payment')}`}>
       <span>{t(monthLabel)}</span>{isPaid?<strong>{t('Paid')}</strong>:<strong className="salary-month-empty-label">{isApplicable?'':t('Not started')}</strong>}
       {isApplicable&&isPaid&&<small>৳{Number(record?.amount||0).toLocaleString('en-BD')} · {record?.paid_date?formatDate(record.paid_date):''}</small>}
      </button>;
     })}
    </div>
   </article>;
  })}
  {!salaryTrackerStudents.length&&<p>{t('No records')}</p>}
 </div>
 <section className="hidden-salary-section">
  <button className="outline" onClick={()=>setShowHiddenSalaryStudents(v=>!v)}>{t(showHiddenSalaryStudents?'Hide hidden students':'Show hidden students')} ({hiddenSalaryStudents.length})</button>
  {showHiddenSalaryStudents&&<div className="hidden-salary-list">{hiddenSalaryStudents.map(s=><div className="hidden-salary-row" key={s.id}><strong>{s.name}</strong><span>{t('Previous paid income remains included in totals.')}</span><div className="hidden-salary-row-actions"><button className="plain" onClick={()=>void setSalaryTrackerHidden(s,false)}>{t('Restore to Salary Tracker')}</button><button className="plain danger-text" disabled={busy} onClick={()=>void permanentlyRemoveHiddenSalaryStudent(s)}>{t('Permanently Remove')}</button></div></div>)}</div>}
 </section>
</>}
{page==='Personal Files'&&<>
 <section className="personal-files-upload">
  <div className="personal-files-heading"><div><h2>{t('Upload a file')}</h2><p>{t('Only you as admin can access these files.')}</p></div><span className="personal-files-lock">⌑</span></div>
  <label>{t('Display name')}<input type="text" value={fileNameDraft} placeholder={t('File name')} onChange={e=>setFileNameDraft(e.target.value)}/></label>
  <label>{t('Choose file')}<input key={fileInputKey} type="file" onChange={e=>{const picked=e.currentTarget.files?.[0]||null;setSelectedFile(picked);if(picked)setFileNameDraft(current=>current.trim()?current:(picked.name.replace(/\.[^.]+$/,'')||picked.name))}}/></label>
  {selectedFile&&<p className="selected-file-note">{selectedFile.name} · {formatFileSize(selectedFile.size)}</p>}
  <div className="personal-files-upload-actions"><small>{t('Maximum file size is 50 MB on the current Supabase Free plan. A larger limit requires a plan upgrade.')}</small><button disabled={!selectedFile||!fileNameDraft.trim()||busy} onClick={()=>void uploadPersonalFile()}>{busy?t('Loading…'):t('Upload')}</button></div>
 </section>
 <section className="personal-file-library">
  <div className="overview-section-heading"><h2>{t('Personal Files')}</h2><span>{data.personal_files.length} {t('Files')}</span></div>
  <div className="personal-file-list">
   {data.personal_files.map(file=><article className="personal-file-row" key={file.id}>
    <span className="personal-file-icon-mark" aria-hidden="true">▤</span>
    <div className="personal-file-details"><button type="button" className="plain file-name-preview" onClick={()=>void openPersonalFile(file)}>{file.display_name}</button><small>{file.original_name}</small><span>{formatFileSize(Number(file.size_bytes||0))} · {formatDateTime(file.created_at)}</span></div>
    <div className="personal-file-actions"><button className="plain" onClick={()=>void openPersonalFile(file)}>{t('Preview')}</button><button className="plain" onClick={()=>void downloadPersonalFile(file)}>{t('Download')}</button><button className="plain danger-text" disabled={busy} onClick={()=>void deletePersonalFile(file)}>{t('Delete file')}</button></div>
   </article>)}
   {!data.personal_files.length&&<p>{t('No files uploaded yet')}</p>}
  </div>
 </section>
</>}
{page==='Teaching Resources'&&<>
 <section className="teaching-resources-page">
  <div className="teaching-resources-intro">
   <div><span className="resource-eyebrow">{t('Teaching Resources')}</span><h2>{t('Teaching tools for your lessons')}</h2><p>{t('A curated collection of interactive tools, simulators and visual resources. Open any tool in a new tab when you need it during a lesson.')}</p></div>
   <div className="resource-count"><strong>{visibleTeachingResources.length}</strong><span>/ {teachingResources.length} {t('Tools')}</span></div>
  </div>
  <div className="resource-toolbar">
   <input type="search" value={resourceSearch} placeholder={t('Search resources')} onChange={e=>setResourceSearch(e.target.value)}/>
   <div className="resource-category-filters" role="group" aria-label={t('Filter resources')}>
    {teachingResourceCategories.map(category=><button type="button" key={category} className={resourceCategory===category?'selected':'outline'} onClick={()=>setResourceCategory(category)}>{t(category)}</button>)}
   </div>
  </div>
  <div className="teaching-resource-grid">
   {visibleTeachingResources.map(tool=><article className="teaching-resource-card" key={tool.id}>
    <div className="teaching-resource-card-top">
     <span className="teaching-resource-icon" aria-hidden="true">{tool.icon}</span>
     <div className="teaching-resource-title"><h3>{tool.name}</h3><p>{t(tool.subtitle)}</p></div>
    </div>
    <p className="teaching-resource-description">{t(tool.description)}</p>
    <div className="teaching-resource-tags">{tool.subjects.map(subject=><span key={subject}>{t(subject)}</span>)}</div>
    <a className="btn teaching-resource-open" href={tool.url} target="_blank" rel="noopener noreferrer">{t('Open Tool')} <span aria-hidden="true">↗</span></a>
   </article>)}
   {!visibleTeachingResources.length&&<div className="resource-empty-state"><span>⌕</span><strong>{t('No matching tools')}</strong><p>{t('Try another subject or search term.')}</p></div>}
  </div>
 </section>
</>}
{page==='History'&&<><div className="controls history-toolbar"><button className="outline" onClick={()=>{setTrash(!trash);setSelected([])}}>{t(trash?'History':'Trash')}</button><button disabled={!selected.length} onClick={()=>history(trash?'restore':'trash')}>{t(trash?'Restore':'Delete')}</button>{trash&&<button disabled={!selected.length} onClick={()=>history('purge')}>{t('Permanently delete')}</button>}<button className="danger-button" disabled={busy||(!data.activity_logs.length&&!data.audit_events.length)} onClick={()=>void clearAllHistory()}>{t('Delete All History')}</button></div>{data.activity_logs.filter(r=>Boolean(r.trashed_at)===trash).map(r=><details key={r.id}><summary><input type="checkbox" checked={selected.includes(r.id)} onChange={e=>setSelected(v=>e.target.checked?[...v,r.id]:v.filter(x=>x!==r.id))}/> {t(r.entity)} · {t(r.action)} · {r.current?.name||r.previous?.name||student(r.current?.student_id||r.previous?.student_id||'')} · {new Date(r.created_at).toLocaleString('en-US',{timeZone:'Asia/Dhaka'})}</summary><p>{t('Previous')}</p><pre>{JSON.stringify(displaySnapshot(r.previous),null,2)}</pre><p>{t('New')}</p><pre>{JSON.stringify(displaySnapshot(r.current),null,2)}</pre></details>)}<h2>{t('Audit trail')}</h2>{data.audit_events.map(r=><p key={r.id}>{t(r.action)} · {r.record_id} · {new Date(r.created_at).toLocaleString('en-US',{timeZone:'Asia/Dhaka'})}</p>)}</>}
{page==='Settings'&&<>
 <form className="settings-password-form" onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const r=await db!.auth.updateUser({password:String(f.get('password'))});setMsg(r.error?r.error.message:'Saved')}}><h2>{t('Change password')}</h2><label>{t('New password')}<input type="password" name="password" minLength={10} required autoComplete="new-password"/></label><button>{t('Save')}</button></form>
 <section className="danger-zone">
  <div className="danger-zone-heading"><span className="danger-zone-icon">!</span><div><h2>{t('Reset Entire Website')}</h2><p>{t('This clears all operational records and uploaded Personal Files. Your admin account, password, website design, branding and Teaching Resources will remain.')}</p></div></div>
  <div className="danger-zone-list">
   <span>{t('Will be cleared')}: {t('Students, Attendance, Schedules, Teaching Hours, Salary Tracker, Income Adjustments, Personal Files, History and Audit Logs.')}</span>
   <span>{t('Will remain')}: {t('Admin login, password, website design, branding, contact details and Teaching Resources.')}</span>
  </div>
  <label>{t('Current admin password')}<input type="password" value={resetPassword} autoComplete="current-password" onChange={e=>setResetPassword(e.target.value)} placeholder={t('Enter your current admin password')}/></label>
  <label>{t('Type RESET ALL to confirm')}<input type="text" value={resetPhrase} autoComplete="off" onChange={e=>setResetPhrase(e.target.value)} placeholder="RESET ALL"/></label>
  <button type="button" className="danger-button reset-entire-website-button" disabled={busy||!resetPassword||resetPhrase!=='RESET ALL'} onClick={()=>void resetEntireWebsite()}>{busy?t('Working…'):t('Reset Entire Website')}</button>
  <small>{t('This action cannot be undone. The reset requires your current admin password and a fresh confirmation.')}</small>
 </section>
</>}
{previewFile&&<div className="overlay file-preview-overlay" onClick={()=>{setPreviewFile(null);setPreviewUrl('');setPreviewText('');setPreviewError('')}}>
 <section className="file-preview-modal" onClick={e=>e.stopPropagation()}>
  <header className="file-preview-header">
   <div><h2>{t('Preview file')}</h2><strong>{previewFile.display_name}</strong><small>{previewFile.original_name} · {formatFileSize(Number(previewFile.size_bytes||0))}</small></div>
   <button type="button" className="plain file-preview-close" aria-label="Close preview" onClick={()=>{setPreviewFile(null);setPreviewUrl('');setPreviewText('');setPreviewError('')}}>✕</button>
  </header>
  <div className="file-preview-actions">
   <a className="btn outline" href={previewKind==='office'?officeTabUrl:previewUrl||undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!previewUrl}>{t('Open in New Tab')} ↗</a>
   <button type="button" className="outline" onClick={()=>void downloadPersonalFile(previewFile)}>{t('Download')}</button>
   {previewKind==='office'&&<small>{t('Office files are previewed using Microsoft Office Online. A temporary secure link is shared with the viewer for 10 minutes.')}</small>}
  </div>
  <div className="file-preview-content">
   {previewLoading&&<div className="file-preview-message">{t('Loading…')}</div>}
   {!previewLoading&&previewError&&<div className="file-preview-message file-preview-error">{previewError}</div>}
   {!previewLoading&&!previewError&&previewKind==='image'&&previewUrl&&<img className="file-preview-image" src={previewUrl} alt={previewFile.display_name}/>}
   {!previewLoading&&!previewError&&previewKind==='pdf'&&previewUrl&&<iframe className="file-preview-frame" src={previewUrl} title={previewFile.display_name}/>}
   {!previewLoading&&!previewError&&previewKind==='office'&&previewUrl&&<iframe className="file-preview-frame" src={officeEmbedUrl} title={previewFile.display_name} allowFullScreen/>}
   {!previewLoading&&!previewError&&previewKind==='text'&&<pre className="file-preview-text">{previewText}</pre>}
   {!previewLoading&&!previewError&&previewKind==='unsupported'&&<div className="file-preview-message">{t('Preview is not available for this file type. You can try opening it in a new tab or download it.')}</div>}
  </div>
 </section>
</div>}
{editor&&<div className="overlay"><form className="modal" onSubmit={e=>{e.preventDefault();const r={...editor.row};if(editor.table==='schedules'&&r.end_time&&r.start_time&&String(r.end_time).slice(0,5)<=String(r.start_time).slice(0,5)){setMsg('End Time must be later than Start Time');return}if(editor.table==='students'&&!r.subjects?.length){setMsg('Select');return}if(editor.table==='students'){for(const k of ['phone','institution','level','guardian','fee','monthly_target','joined','notes'])if(r[k]==='')r[k]=null;if(!r.status)r.status='active'}void mutate(editor.table,r)}}><h2>{t(editor.row.id?'Edit':editor.table==='students'?'Add student':'Add schedule')}</h2>{(editor.table==='students'?studentFields:scheduleFields).map(k=>{const v=editor.row[k]??'';const update=(value:any)=>setEditor(old=>old?{...old,row:{...old.row,[k]:value}}:null);const opts:Record<string,string[]>={level:classOptions,status:['active','inactive'],mode:['online','offline']};const isStudentForm=editor.table==='students';const selectedStudent=!isStudentForm?data.students.find(s=>s.id===editor.row.student_id):undefined;const availableSubjects=Array.isArray(selectedStudent?.subjects)?selectedStudent.subjects:[];return <label key={k}>{t(formFieldLabels[k]||k)}{k==='subjects'?<div className="controls">{['Physics','Chemistry','Mathematics'].map(s=><label key={s}><input type="checkbox" checked={Array.isArray(v)&&v.includes(s)} onChange={e=>update(e.target.checked?[...(v||[]),s]:(v||[]).filter((x:string)=>x!==s))}/>{t(s)}</label>)}</div>:k==='student_id'?<select required value={v} onChange={e=>{const nextId=e.target.value;const nextStudent=data.students.find(s=>s.id===nextId);const nextSubjects=Array.isArray(nextStudent?.subjects)?nextStudent.subjects:[];setEditor(old=>old?{...old,row:{...old.row,student_id:nextId,class_name:nextStudent?.level||'',subject:nextSubjects.length===1?nextSubjects[0]:nextSubjects.includes(old.row.subject)?old.row.subject:''}}:null)}}><option value="">{t('Select')}</option>{data.students.filter(s=>s.status==='active'||s.id===v).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>:k==='class_name'&&!isStudentForm?<><input className="auto-filled-field" type="text" value={selectedStudent?.level?t(selectedStudent.level):selectedStudent?t('Not assigned'):t('Select student first')} readOnly/><small className="schedule-auto-hint">{t('Class is filled from the student profile.')}</small></>:k==='subject'&&!isStudentForm?<><select required value={v} disabled={!selectedStudent||availableSubjects.length===0} onChange={e=>update(e.target.value)}><option value="">{t(availableSubjects.length?'Select subject':'No saved subjects')}</option>{availableSubjects.map((s:string)=><option key={s} value={s}>{t(s)}</option>)}{v&&!availableSubjects.includes(v)&&<option value={v}>{t(v)}</option>}</select>{availableSubjects.length>1&&<small className="schedule-auto-hint">{t('Choose from the student’s saved subjects.')}</small>}</>:opts[k]?<select required={!isStudentForm} value={v} onChange={e=>update(e.target.value)}><option value="">{t('Select')}</option>{[...opts[k],...(v&&!opts[k].includes(v)?[v]:[])].map(s=><option key={s} value={s}>{t(s)}</option>)}</select>:k==='notes'?<textarea value={v} onChange={e=>update(e.target.value)}/>:<input required={isStudentForm?k==='name':!['notes','location','end_time'].includes(k)} type={['day','joined'].includes(k)?'date':k.endsWith('_time')?'time':k==='fee'||k==='monthly_target'?'number':k==='phone'||k==='guardian'?'tel':'text'} min={k==='fee'?0:k==='monthly_target'?1:undefined} max={k==='monthly_target'?31:undefined} step={k==='fee'?'0.01':k==='monthly_target'?1:undefined} value={v} lang={['day','joined'].includes(k)?'en-US':undefined} onChange={e=>update(e.target.value)}/>}</label>})}<p role="status">{t(msg)}</p><div className="controls"><button disabled={busy}>{t('Save')}</button><button type="button" className="outline" onClick={()=>setEditor(null)}>{t('Cancel')}</button></div></form></div>}
{detail&&<div className="overlay"><div className="modal"><h2>{detail.name}</h2>{studentFields.map(k=><p key={k}><strong>{t(formFieldLabels[k]||k)}:</strong> {k==='joined'?formatDate(detail[k]):Array.isArray(detail[k])?detail[k].map(t).join(', '):t(String(detail[k]??''))}</p>)}{attendanceReport(data.attendance.filter(a=>a.student_id===detail.id))}<h3>{t('Attendance')}</h3>{data.attendance.filter(a=>a.student_id===detail.id).map(a=><p key={a.id}>{formatDate(a.day)} · {t(a.status)}</p>)}<h3>{t('History')}</h3>{data.activity_logs.filter(a=>!a.trashed_at&&(a.record_id===detail.id||a.current?.student_id===detail.id||a.previous?.student_id===detail.id)).map(a=><p key={a.id}>{t(a.action)} · {t(a.entity)} · {new Date(a.created_at).toLocaleString('en-US',{timeZone:'Asia/Dhaka'})}</p>)}<button onClick={()=>setDetail(null)}>{t('Cancel')}</button></div></div>}
</main></div>}
createRoot(document.getElementById('root')!).render(<App/>);