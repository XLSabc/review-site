// 17　查子串，最后一个起点为什么要算
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int countSub(const char s[],const char t[]){
    int n=strlen(s),m=strlen(t);
    if(m==0) return 0;
    int ans=0;
    for(int i=0;i+m<=n;++i){
        int j=0;
        while(j<m && s[i+j]==t[j])
            ++j;
        if(j==m) ++ans;
    }
    return ans;
}
int main(){
    cout<<countSub("banana","ana")<<" "<<countSub("aaaa","aa")<<" "<<countSub("a","ab");
    return 0;
}
