// 01　平均成绩与高于平均分的人数
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int n;
    cin>>n;
    double s[100],sum=0;
    for(int i=0;i<n;++i){
        cin>>s[i];
        sum+=s[i];
    }
    double avg=sum/n;
    int k=0;
    for(int i=0;i<n;++i)
        if(s[i]>avg) ++k;
    cout<<avg<<" "<<k;
    return 0;
}
