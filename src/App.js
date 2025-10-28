// استيراد المكتبات التي نحتاجها
import React, { useState, useEffect } from "react";
// استيراد مكتبة ethers بدلاً من Web3
import { ethers } from "ethers";

function App() {
  // تعريف الحالة (state) لتخزين بيانات المستخدم
  const [account, setAccount] = useState("");
  // لتخزين نسخة العقد (ethers.Contract)
  const [contract, setContract] = useState(null);
  const [voteCount, setVoteCount] = useState(0);

  // عند تحميل الصفحة لأول مرة
  useEffect(() => {
    loadBlockchainData(); // استدعاء دالة لتحميل بيانات البلوكشين
  }, []);

  // دالة لتحميل بيانات البلوكشين
  async function loadBlockchainData() {
    // نتأكد أن MetaMask متصل بالمتصفح
    if (window.ethereum) {
      try {
        // طلب اتصال بـ MetaMask (للحصول على الأذونات والحسابات)
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });

        // 1. إنشاء موفر (Provider) باستخدام ethers للاتصال بالشبكة
        // يستخدم نافذة Ethereum (المزودة من MetaMask) كمصدر للبيانات
        const provider = new ethers.providers.Web3Provider(window.ethereum);

        // 2. الحصول على الحساب الحالي
        setAccount(accounts[0]); // حفظ الحساب الأول في الحالة

        // 3. الحصول على الموقّع (Signer) - مطلوب لإرسال المعاملات
        const signer = provider.getSigner();

        // هنا نربط العقد الذكي (smart contract)
        const contractAddress = "0x123456789abcdef..."; // العنوان الافتراضي للعقد
        const abi = [
          {
            "constant": false,
            "inputs": [],
            "name": "vote",
            "outputs": [],
            "type": "function"
          },
          {
            "constant": true,
            "inputs": [],
            "name": "getVotes",
            "outputs": [{ "name": "", "type": "uint256" }],
            "type": "function"
          }
        ];

        // 4. إنشاء نسخة من العقد الذكي
        // في Ethers.js، يتم تمرير الـ (signer) لتمكين إرسال المعاملات
        const contractInstance = new ethers.Contract(contractAddress, abi, signer);
        setContract(contractInstance);

        // 5. جلب عدد الأصوات الحالي
        // استدعاء دالة القراءة يتم مباشرة من نسخة العقد
        let count = await contractInstance.getVotes();

        // تحويل القيمة الكبيرة (BigNumber) إلى سلسلة نصية أو عدد
        setVoteCount(count.toString());
      } catch (error) {
        console.error("خطأ أثناء تحميل بيانات البلوكشين:", error);
      }
    } else {
      alert("الرجاء تثبيت MetaMask للاتصال بالبلوكشين");
    }
  }

  // دالة للتصويت
  async function handleVote() {
    if (!contract || !account) {
      alert("لم يتم تحميل العقد أو الحساب بعد.");
      return;
    }
    try {
      // استدعاء دالة العقد التي تغير حالة البلوكشين (تتطلب توقيع)
      // Ethers.js يعالج التوقيع وإرسال المعاملة تلقائياً عبر Signer المرفق بالعقد
      const tx = await contract.vote();
      
      // انتظار تأكيد المعاملة على البلوكشين
      await tx.wait();

      // جلب عدد الأصوات المحدث
      let count = await contract.getVotes();
      
      // تحديث العداد بعد التصويت
      setVoteCount(count.toString()); 
    } catch (error) {
      console.error("خطأ أثناء التصويت:", error);
    }
  }

  // واجهة المستخدم
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>منصة تصويت لامركزية</h1>
      <p>الحساب المتصل: {account}</p>
      <p>عدد الأصوات الحالية: {voteCount}</p>
      <button onClick={handleVote}>صوّت الآن</button>
    </div>
  );
}

export default App;
